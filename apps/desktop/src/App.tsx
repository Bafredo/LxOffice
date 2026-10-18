import React, { useState, useEffect, useRef } from 'react';
import { isTauri } from '@tauri-apps/api/core';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import FontFamily from '@tiptap/extension-font-family';
import Highlight from '@tiptap/extension-highlight';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import Placeholder from '@tiptap/extension-placeholder';
import { ResizableImageExtension } from './extensions/ResizableImageExtension';
import Link from '@tiptap/extension-link';
import { FontSize } from './extensions/FontSize';
import { StyledUnderline } from './extensions/StyledUnderline';
import { PageBreakExtension } from './extensions/PageBreakExtension';
import { ShapeExtension, ShapeType } from './extensions/ShapeExtension';
import { Indent } from './extensions/Indent';
import { AutoPageBreak, autoPageBreakPluginKey } from './extensions/AutoPageBreakPlugin';

import { TitleBar } from './components/TitleBar';
import { Ribbon } from './components/Ribbon/Ribbon';
import { HorizontalRuler } from './components/Ruler/HorizontalRuler';
import { DocumentCanvas } from './components/Editor/DocumentCanvas';
import { StatusBar } from './components/StatusBar/StatusBar';
import { BackstageView, AppSettings, defaultAppSettings } from './components/Backstage/BackstageView';
import { UnsavedChangesDialog } from './components/Dialogs/UnsavedChangesDialog';
import { PageSetup, ViewMode, DocumentMetadata, RibbonTab } from './types';
import { CommandBrowser } from './components/Ribbon/SpecCommands';
import { SpecCommand } from './specCatalog';
import { openDocumentFile, saveDocumentFile, openDocumentFromPath } from './documentFiles';
import { defaultPageSetup, titleFromPath } from './documentFormat';
import { commandIdForSpec, executeCommand, CommandId } from './commands/registry';
import { DocumentTemplate, templates } from './templates';
import { pageDimensions } from './pageGeometry';
import { documentStatistics } from './documentStats';
import { invokeDocumentStats, invokePaginateDocument } from './commands/engineBridge';
import { addRecentDocument, RecentDocumentItem } from './recentDocuments';
import { CloudDocument } from './account';

const INITIAL_CONTENT = '<p></p>';

export const App: React.FC = () => {
  const [isBackstageOpen, setIsBackstageOpen] = useState(false);
  const [showRuler, setShowRuler] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('print');
  const [zoom, setZoom] = useState(100);
  const [commandBrowserOpen, setCommandBrowserOpen] = useState(false);
  const [commandTab, setCommandTab] = useState<RibbonTab>('home');
  const [commandSelection, setCommandSelection] = useState<SpecCommand | null>(null);
  const [drawingShape, setDrawingShape] = useState<ShapeType | null>(null);
  const [isEditingHeaderFooter, setIsEditingHeaderFooter] = useState(false);
  const [unsavedDialogOpen, setUnsavedDialogOpen] = useState(false);
  const [unsavedSaving, setUnsavedSaving] = useState(false);
  const [pendingUnsavedAction, setPendingUnsavedAction] = useState<
    | { type: 'close' }
    | { type: 'new'; template?: DocumentTemplate }
    | { type: 'open' }
    | { type: 'open_path'; path: string }
    | { type: 'open_recent'; doc: RecentDocumentItem | CloudDocument }
    | null
  >(null);
  const saveInProgress = useRef(false);
  const dirtyRef = useRef(false);
  const forceCloseRef = useRef(false);
  const documentCounter = useRef(1);
  const statsDebounceRef = useRef<number | null>(null);

  useEffect(() => {
    if (drawingShape) {
      document.documentElement.setAttribute('data-drawing-shape', drawingShape);
    } else {
      document.documentElement.removeAttribute('data-drawing-shape');
    }
  }, [drawingShape]);

  const [metadata, setMetadata] = useState<DocumentMetadata>({
    title: 'Document1',
    saved: true,
    pageCount: 1,
    wordCount: 0,
    characterCount: 0,
    characterCountNoSpaces: 0,
    paragraphCount: 1,
    lastModified: new Date(),
  });

  const metadataRef = useRef(metadata);
  useEffect(() => {
    metadataRef.current = metadata;
  }, [metadata]);

  const [pageSetup, setPageSetup] = useState<PageSetup>(defaultPageSetup);

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem('lxoffice_settings');
      if (saved) {
        return { ...defaultAppSettings, ...JSON.parse(saved) };
      }
    } catch {}
    return defaultAppSettings;
  });

  const handleUpdateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem('lxoffice_settings', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // TipTap / ProseMirror instance
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        history: {
          depth: 100,
          newGroupDelay: 500,
        },
      }),
      StyledUnderline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TextStyle,
      Color,
      FontFamily,
      FontSize,
      Highlight.configure({ multicolor: true }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      Subscript,
      Superscript,
      Placeholder.configure({
        placeholder: 'Start writing or press "/" for commands...',
      }),
      ResizableImageExtension,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-[#185abd] underline cursor-pointer',
        },
      }),
      PageBreakExtension,
      AutoPageBreak,
      ShapeExtension,
      Indent,
    ],
    content: INITIAL_CONTENT,
    onUpdate: ({ editor: ed }) => {
      dirtyRef.current = true;
      // 1. Immediate local stats update for zero-latency typing
      setMetadata((prev) => ({
        ...prev,
        saved: false,
        ...documentStatistics(ed),
        lastModified: new Date(),
      }));

      // 2. Debounced background Rust engine computation for layout pagination and exact counts
      if (statsDebounceRef.current) clearTimeout(statsDebounceRef.current);
      statsDebounceRef.current = window.setTimeout(async () => {
        const content = ed.getHTML();
        const [stats, pag] = await Promise.all([
          invokeDocumentStats(content),
          invokePaginateDocument(
            content,
            pageSetup.paperSize,
            pageSetup.orientation,
            pageSetup.margins.top * 0.75,
            pageSetup.margins.bottom * 0.75,
            pageSetup.margins.left * 0.75,
            pageSetup.margins.right * 0.75
          ),
        ]);
        setMetadata((prev) => ({
          ...prev,
          wordCount: stats.words,
          characterCount: stats.characters,
          characterCountNoSpaces: stats.characters_no_spaces,
          paragraphCount: stats.paragraphs,
          pageCount: pag.total_pages,
        }));
      }, 150);
    },
  });

  useEffect(() => { editor?.setEditable(viewMode !== 'read'); }, [editor, viewMode]);

  // Calculate initial word count and pagination on mount or template switch
  useEffect(() => {
    if (editor) {
      setMetadata((prev) => ({
        ...prev,
        ...documentStatistics(editor),
      }));
      const content = editor.getHTML();
      Promise.all([
        invokeDocumentStats(content),
        invokePaginateDocument(content, pageSetup.paperSize, pageSetup.orientation),
      ]).then(([stats, pag]) => {
        setMetadata((prev) => ({
          ...prev,
          wordCount: stats.words,
          characterCount: stats.characters,
          characterCountNoSpaces: stats.characters_no_spaces,
          paragraphCount: stats.paragraphs,
          pageCount: pag.total_pages,
        }));
      });
    }
  }, [editor, pageSetup]);

  useEffect(() => { dirtyRef.current = !metadata.saved; }, [metadata.saved]);

  useEffect(() => {
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirtyRef.current) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, []);

  useEffect(() => {
    if (!isTauri()) return;
    let active = true;
    let unlisten: (() => void) | undefined;
    import('@tauri-apps/api/window').then(async ({ getCurrentWindow }) => {
      const appWindow = getCurrentWindow();
      const stop = await appWindow.onCloseRequested((event) => {
        if (!dirtyRef.current) return;
        event.preventDefault();
        if (window.confirm('Discard your unsaved changes and close LxOffice?')) {
          dirtyRef.current = false;
          void appWindow.close();
        }
      });
      if (active) unlisten = stop;
      else stop();
    });
    return () => { active = false; unlisten?.(); };
  }, []);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+S: Save
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void handleSave();
      }
      // Ctrl+P: Print
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        handlePrint();
      }
      // Escape: Close Backstage or Header/Footer editing
      if (e.key === 'Escape' && isBackstageOpen) {
        setIsBackstageOpen(false);
      }
      if (e.key === 'Escape' && isEditingHeaderFooter) {
        setIsEditingHeaderFooter(false);
      }
      if (e.key === 'Escape') setCommandBrowserOpen(false);
      if (e.altKey && e.key.toLowerCase() === 'q') {
        e.preventDefault();
        setCommandBrowserOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBackstageOpen, isEditingHeaderFooter, editor, metadata, pageSetup]);

  // Intercept window close when uncommitted changes exist
  useEffect(() => {
    if (!isTauri()) return;
    let unlistenFn: (() => void) | undefined;
    import('@tauri-apps/api/window').then(({ getCurrentWindow }) => {
      getCurrentWindow().onCloseRequested((event) => {
        if (forceCloseRef.current) return;
        if (!dirtyRef.current && metadataRef.current.saved) return;
        event.preventDefault();
        setPendingUnsavedAction({ type: 'close' });
        setUnsavedDialogOpen(true);
      }).then((unlisten) => {
        unlistenFn = unlisten;
      });
    });
    return () => {
      if (unlistenFn) unlistenFn();
    };
  }, []);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current || !metadataRef.current.saved) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // Background AutoSave (2s by default, interval & toggle configurable in Options & About under File)
  useEffect(() => {
    if (!settings.autoSaveEnabled || settings.autoSaveIntervalSec <= 0) return;

    const intervalMs = settings.autoSaveIntervalSec * 1000;
    const timer = window.setInterval(async () => {
      if (!dirtyRef.current || saveInProgress.current || !editor) return;

      const content = editor.getHTML();
      const docData = {
        version: 1 as const,
        title: metadata.title,
        pageSetup,
        content,
        savedAt: new Date().toISOString(),
      };

      try {
        localStorage.setItem('lxoffice_autosave_draft', JSON.stringify(docData));
      } catch {}

      if (metadata.filePath && isTauri()) {
        saveInProgress.current = true;
        try {
          await saveDocumentFile(docData, metadata.filePath, false);
          dirtyRef.current = false;
          setMetadata((prev) => ({ ...prev, saved: true, lastModified: new Date() }));
        } catch (e) {
          console.warn('AutoSave background error:', e);
        } finally {
          saveInProgress.current = false;
        }
      } else {
        dirtyRef.current = false;
        setMetadata((prev) => ({ ...prev, saved: true }));
      }
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [settings.autoSaveEnabled, settings.autoSaveIntervalSec, editor, metadata.filePath, metadata.title, pageSetup]);

  const handleSave = async (saveAs = false, targetPath?: string): Promise<boolean> => {
    if (!editor || saveInProgress.current) return false;
    saveInProgress.current = true;
    const content = editor.getHTML();
    const docData = {
      version: 1 as const,
      title: metadata.title,
      pageSetup,
      content,
      savedAt: new Date().toISOString(),
    };
    try {
      const pathToUse = targetPath || metadata.filePath;
      const path = await saveDocumentFile(docData, pathToUse, saveAs && !targetPath);
      if (!path) return false;
      const saved = editor.getHTML() === content;
      dirtyRef.current = !saved;
      const docTitle = titleFromPath(path);
      setMetadata((prev) => ({ ...prev, title: docTitle, filePath: isTauri() ? path : undefined, saved }));
      addRecentDocument({
        title: docTitle,
        filePath: isTauri() ? path : undefined,
        previewSnippet: editor.getText().substring(0, 100),
      });
      return true;
    } catch (error) {
      alert(`Could not save the document: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    } finally {
      saveInProgress.current = false;
    }
  };

  const handleSaveAs = (targetPath?: string): Promise<boolean> => {
    return handleSave(true, targetPath);
  };

  const doCloseWindow = () => {
    if (isTauri()) {
      forceCloseRef.current = true;
      import('@tauri-apps/api/window').then(({ getCurrentWindow }) => {
        getCurrentWindow().destroy().catch(() => getCurrentWindow().close());
      });
    } else {
      window.close();
    }
  };

  const doNewDocument = (template: DocumentTemplate = 'blank'): boolean => {
    if (!editor) return false;
    documentCounter.current += 1;
    editor.commands.setContent(templates[template].content);
    dirtyRef.current = false;
    setPageSetup(defaultPageSetup());
    setMetadata({
      title: template === 'blank' ? `Document${documentCounter.current}` : templates[template].title,
      saved: true,
      pageCount: 1,
      ...documentStatistics(editor),
      lastModified: new Date(),
    });
    setIsBackstageOpen(false);
    return true;
  };

  const doOpenDocument = async () => {
    if (!editor) return;
    try {
      const opened = await openDocumentFile();
      if (!opened) return;
      editor.commands.setContent(opened.document.content);
      dirtyRef.current = false;
      setPageSetup(opened.document.pageSetup);
      setMetadata({
        title: opened.document.title,
        saved: true,
        pageCount: 1,
        ...documentStatistics(editor),
        lastModified: new Date(opened.document.savedAt),
        filePath: opened.path,
      });
      addRecentDocument({
        title: opened.document.title,
        filePath: opened.path,
        previewSnippet: editor.getText().substring(0, 100),
      });
      setIsBackstageOpen(false);
    } catch (error) {
      alert(`Could not open the document: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  const doOpenDocumentFromPath = async (filePath: string) => {
    if (!editor) return;
    try {
      const opened = await openDocumentFromPath(filePath);
      if (!opened) return;
      editor.commands.setContent(opened.document.content);
      dirtyRef.current = false;
      setPageSetup(opened.document.pageSetup);
      setMetadata({
        title: opened.document.title,
        saved: true,
        pageCount: 1,
        ...documentStatistics(editor),
        lastModified: new Date(opened.document.savedAt),
        filePath: opened.path,
      });
      addRecentDocument({
        title: opened.document.title,
        filePath: opened.path,
        previewSnippet: editor.getText().substring(0, 100),
        content: opened.document.content,
      });
      setIsBackstageOpen(false);
    } catch (error) {
      alert(`Could not open document: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  const doOpenRecentDocument = async (doc: RecentDocumentItem | CloudDocument) => {
    if (!editor) return;
    try {
      // 1. Try real file path from disk first if available
      if ('filePath' in doc && doc.filePath) {
        try {
          const opened = await openDocumentFromPath(doc.filePath);
          if (opened) {
            editor.commands.setContent(opened.document.content);
            dirtyRef.current = false;
            setPageSetup(opened.document.pageSetup);
            setMetadata({
              title: opened.document.title,
              saved: true,
              pageCount: 1,
              ...documentStatistics(editor),
              lastModified: new Date(opened.document.savedAt),
              filePath: opened.path,
            });
            addRecentDocument({
              title: opened.document.title,
              filePath: opened.path,
              previewSnippet: editor.getText().substring(0, 100),
              content: opened.document.content,
            });
            setIsBackstageOpen(false);
            return;
          }
        } catch (e) {
          console.warn('Could not open from disk path:', doc.filePath, e);
        }
      }

      // 2. Open embedded content (sample recents or cloud documents)
      if ('content' in doc && doc.content) {
        editor.commands.setContent(doc.content);
        dirtyRef.current = false;
        setPageSetup(defaultPageSetup());
        setMetadata({
          title: doc.title,
          saved: true,
          pageCount: 1,
          ...documentStatistics(editor),
          lastModified: new Date(),
          filePath: 'filePath' in doc ? doc.filePath : undefined,
        });
        addRecentDocument({
          title: doc.title,
          filePath: 'filePath' in doc ? doc.filePath : undefined,
          previewSnippet: editor.getText().substring(0, 100),
          cloud: 'cloud' in doc ? doc.cloud : false,
          cloudProvider: 'cloudProvider' in doc ? doc.cloudProvider : ('provider' in doc ? doc.provider : undefined),
          content: doc.content,
        });
        setIsBackstageOpen(false);
      }
    } catch (error) {
      alert(`Could not open recent document: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  const executePendingAction = (action: typeof pendingUnsavedAction) => {
    if (!action) return;
    if (action.type === 'close') {
      doCloseWindow();
    } else if (action.type === 'new') {
      doNewDocument(action.template);
    } else if (action.type === 'open') {
      void doOpenDocument();
    } else if (action.type === 'open_path') {
      void doOpenDocumentFromPath(action.path);
    } else if (action.type === 'open_recent') {
      void doOpenRecentDocument(action.doc);
    }
    setPendingUnsavedAction(null);
  };

  const handleUnsavedDialogSave = async () => {
    setUnsavedSaving(true);
    try {
      const ok = await handleSave(false);
      if (ok) {
        const action = pendingUnsavedAction;
        setUnsavedDialogOpen(false);
        executePendingAction(action);
      }
    } finally {
      setUnsavedSaving(false);
    }
  };

  const handleUnsavedDialogDontSave = () => {
    dirtyRef.current = false;
    setMetadata((prev) => ({ ...prev, saved: true }));
    const action = pendingUnsavedAction;
    setUnsavedDialogOpen(false);
    executePendingAction(action);
  };

  const handleUnsavedDialogCancel = () => {
    setUnsavedDialogOpen(false);
    setPendingUnsavedAction(null);
  };

  const handleRequestWindowClose = () => {
    if (dirtyRef.current || !metadata.saved) {
      setPendingUnsavedAction({ type: 'close' });
      setUnsavedDialogOpen(true);
    } else {
      doCloseWindow();
    }
  };

  const handleNewDocument = (template: DocumentTemplate = 'blank'): boolean => {
    if (dirtyRef.current || !metadata.saved) {
      setPendingUnsavedAction({ type: 'new', template });
      setUnsavedDialogOpen(true);
      return false;
    }
    return doNewDocument(template);
  };

  const handleOpenDocument = () => {
    if (dirtyRef.current || !metadata.saved) {
      setPendingUnsavedAction({ type: 'open' });
      setUnsavedDialogOpen(true);
      return;
    }
    void doOpenDocument();
  };

  const handleOpenDocumentFromPath = (path: string) => {
    if (dirtyRef.current || !metadata.saved) {
      setPendingUnsavedAction({ type: 'open_path', path });
      setUnsavedDialogOpen(true);
      return;
    }
    void doOpenDocumentFromPath(path);
  };

  const handleOpenRecentDocument = (doc: RecentDocumentItem | CloudDocument) => {
    if (dirtyRef.current || !metadata.saved) {
      setPendingUnsavedAction({ type: 'open_recent', doc });
      setUnsavedDialogOpen(true);
      return;
    }
    void doOpenRecentDocument(doc);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPdf = () => {
    window.print();
  };

  const runCommand = (id: CommandId) => {
    const ran = executeCommand(id, { editor, setViewMode, save: () => { void handleSave(); }, print: handlePrint });
    if (ran) setCommandBrowserOpen(false);
  };

  const canUndo = editor?.can().undo() ?? false;
  const canRedo = editor?.can().redo() ?? false;

  let currentPage = 1;
  let pageBreakCount = 0;
  let autoBreakCount = 0;
  if (editor) {
    const from = editor.state.selection.from;
    editor.state.doc.descendants((node, pos) => {
      if (node.type.name === 'pageBreak') {
        pageBreakCount++;
        if (pos < from) {
          currentPage++;
        }
      }
    });
    const autoBreakState = autoPageBreakPluginKey.getState(editor.state);
    if (autoBreakState) {
      autoBreakCount = autoBreakState.breakCount;
      for (const p of autoBreakState.breakPositions) {
        if (p < from) {
          currentPage++;
        }
      }
    }
  }
  const displayPageCount = Math.max(metadata.pageCount, pageBreakCount + autoBreakCount + 1);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#f3f2f1] font-fluent select-none">
      {/* 1. Word Title Bar & Quick Access Toolbar */}
      <TitleBar
        title={metadata.title}
        isSaved={metadata.saved}
        hasFilePath={Boolean(metadata.filePath)}
        onSave={() => { void handleSave(); }}
        onUndo={() => runCommand('undo')}
        onRedo={() => runCommand('redo')}
        canUndo={canUndo}
        canRedo={canRedo}
        onSearchFocus={() => { setCommandSelection(null); setCommandBrowserOpen(true); }}
        onClose={handleRequestWindowClose}
      />

      {/* 2. Microsoft Word Ribbon System */}
      {viewMode !== 'read' && <Ribbon
        editor={editor}
        onOpenFileMenu={() => setIsBackstageOpen(true)}
        pageSetup={pageSetup}
        onUpdatePageSetup={(updates) => { dirtyRef.current = true; setPageSetup((prev) => ({ ...prev, ...updates })); setMetadata((prev) => ({ ...prev, saved: false })); }}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        showRuler={showRuler}
        onToggleRuler={() => setShowRuler(!showRuler)}
        zoom={zoom}
        onChangeZoom={setZoom}
        onBrowseCommands={(tab, item) => {
          if (item) {
            const id = commandIdForSpec(item);
            if (id) { runCommand(id); return; }
          }
          setCommandTab(tab); setCommandSelection(item || null); setCommandBrowserOpen(true);
        }}
        onCommand={runCommand}
        onStartDrawShape={(st) => setDrawingShape(st)}
        isEditingHeaderFooter={isEditingHeaderFooter}
        onCloseHeaderFooter={() => setIsEditingHeaderFooter(false)}
        onEditHeaderFooter={() => setIsEditingHeaderFooter(true)}
        documentTitle={metadata.title}
      />}

      {/* 3. Horizontal Interactive Ruler */}
      {showRuler && viewMode === 'print' && (
        <HorizontalRuler
          pageWidth={pageDimensions(pageSetup).width}
          marginLeft={pageSetup.margins.left}
          marginRight={pageSetup.margins.right}
          zoom={zoom}
        />
      )}

      {/* 4. Paginated Document Canvas */}
      <DocumentCanvas
        editor={editor}
        pageSetup={pageSetup}
        viewMode={viewMode}
        zoom={zoom}
        drawingShape={drawingShape}
        onFinishDrawShape={() => setDrawingShape(null)}
        documentTitle={metadata.title}
        isEditingHeaderFooter={isEditingHeaderFooter}
        onStartEditHeaderFooter={() => setIsEditingHeaderFooter(true)}
        onCloseHeaderFooter={() => setIsEditingHeaderFooter(false)}
        onUpdatePageSetup={(updates) => {
          dirtyRef.current = true;
          setPageSetup((prev) => ({ ...prev, ...updates }));
          setMetadata((prev) => ({ ...prev, saved: false }));
        }}
      />

      {/* 5. Bottom Status Bar */}
      <StatusBar
        pageCount={displayPageCount}
        currentPage={currentPage}
        wordCount={metadata.wordCount}
        characterCount={metadata.characterCount}
        characterCountNoSpaces={metadata.characterCountNoSpaces}
        paragraphCount={metadata.paragraphCount}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        zoom={zoom}
        onChangeZoom={setZoom}
      />

      {/* 6. Fullscreen Word Backstage (File Menu) View */}
      <BackstageView
        isOpen={isBackstageOpen}
        onClose={() => setIsBackstageOpen(false)}
        metadata={metadata}
        pageSetup={pageSetup}
        onUpdatePageSetup={(updates) => {
          dirtyRef.current = true;
          setPageSetup((prev) => ({ ...prev, ...updates }));
          setMetadata((prev) => ({ ...prev, saved: false }));
        }}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onNewDocument={handleNewDocument}
        onOpenDocument={handleOpenDocument}
        onOpenDocumentFromPath={handleOpenDocumentFromPath}
        onOpenRecentDocument={handleOpenRecentDocument}
        onSaveDocument={() => handleSave(false)}
        onSaveAsDocument={(targetPath) => handleSave(true, targetPath)}
        onPrintDocument={handlePrint}
        onExportPdf={handleExportPdf}
        onBrowseFileCommands={() => { setCommandTab('file'); setCommandSelection(null); setCommandBrowserOpen(true); }}
        documentContent={editor?.getHTML() || ''}
      />
      <CommandBrowser open={commandBrowserOpen} onClose={() => setCommandBrowserOpen(false)} activeTab={commandTab} selectedCommand={commandSelection} onExecute={runCommand} />

      {/* 7. Word Unsaved Changes Confirmation Dialog */}
      <UnsavedChangesDialog
        isOpen={unsavedDialogOpen}
        documentTitle={metadata.title}
        saving={unsavedSaving}
        onSave={handleUnsavedDialogSave}
        onDontSave={handleUnsavedDialogDontSave}
        onCancel={handleUnsavedDialogCancel}
      />
    </div>
  );
};

export default App;
