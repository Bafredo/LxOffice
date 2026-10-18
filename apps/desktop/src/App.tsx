import React, { useState, useEffect } from 'react';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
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

import { TitleBar } from './components/TitleBar';
import { Ribbon } from './components/Ribbon/Ribbon';
import { HorizontalRuler } from './components/Ruler/HorizontalRuler';
import { DocumentCanvas } from './components/Editor/DocumentCanvas';
import { StatusBar } from './components/StatusBar/StatusBar';
import { BackstageView } from './components/Backstage/BackstageView';
import { PageSetup, ViewMode, DocumentMetadata } from './types';

const INITIAL_CONTENT = `
<h1>Welcome to LxOffice Word</h1>
<p>An open-source, offline-first word processor engineered with an authentic Microsoft Word interface and desktop experience.</p>

<h2>Key Features & Capabilities</h2>
<p>LxOffice Word gives you full creative control over your documents without cloud subscriptions or online logins:</p>

<ul>
  <li><strong>Full Microsoft Word Ribbon:</strong> Home, Insert, Layout, and View tabs with complete formatting toolbars.</li>
  <li><strong>Authentic Page Layout:</strong> True-to-scale A4 and Letter canvas with real margins, page headers, footers, and interactive rulers.</li>
  <li><strong>Rich Text & Typography:</strong> Full font family picker, font sizes, colors, highlighting, subscript/superscript, and line alignment.</li>
  <li><strong>Tables & Objects:</strong> Insert and edit styled tables, shapes, dividers, and illustrations.</li>
  <li><strong>Backstage View:</strong> Complete File menu with document properties, recent files, template gallery, and quick export.</li>
</ul>

<h2>Project Roadmap Table</h2>
<table>
  <tbody>
    <tr>
      <th>Milestone</th>
      <th>Application</th>
      <th>Target Capabilities</th>
      <th>Status</th>
    </tr>
    <tr>
      <td><strong>v0.1.0</strong></td>
      <td>LxOffice Word</td>
      <td>Desktop MVP, ProseMirror editing, .osdoc serialization, formatting</td>
      <td><strong>Active</strong></td>
    </tr>
    <tr>
      <td><strong>v0.2.0</strong></td>
      <td>LxOffice Excel</td>
      <td>Spreadsheet engine, formulas, charts, multi-sheet workbooks</td>
      <td>Planned</td>
    </tr>
    <tr>
      <td><strong>v0.3.0</strong></td>
      <td>LxOffice PowerPoint</td>
      <td>Slide design, animations, presentation canvas, templates</td>
      <td>Planned</td>
    </tr>
  </tbody>
</table>

<p>You can immediately start editing this text, change fonts, apply headings, or click <strong>File</strong> to test the Word Backstage view.</p>
`;

export const App: React.FC = () => {
  const [isBackstageOpen, setIsBackstageOpen] = useState(false);
  const [showRuler, setShowRuler] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('print');
  const [zoom, setZoom] = useState(100);

  const [metadata, setMetadata] = useState<DocumentMetadata>({
    title: 'Document1',
    saved: true,
    pageCount: 1,
    wordCount: 0,
    characterCount: 0,
    lastModified: new Date(),
  });

  const [pageSetup, setPageSetup] = useState<PageSetup>({
    paperSize: 'a4',
    orientation: 'portrait',
    margins: {
      top: 96,
      bottom: 96,
      left: 96,
      right: 96,
    },
  });

  // TipTap / ProseMirror instance
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        history: {
          depth: 100,
          newGroupDelay: 500,
        },
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TextStyle,
      Color,
      FontFamily,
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
    ],
    content: INITIAL_CONTENT,
    onUpdate: ({ editor: ed }) => {
      const text = ed.getText();
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      const chars = text.length;

      setMetadata((prev) => ({
        ...prev,
        saved: false,
        wordCount: words,
        characterCount: chars,
        lastModified: new Date(),
      }));
    },
  });

  // Calculate initial word count on mount
  useEffect(() => {
    if (editor) {
      const text = editor.getText();
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      setMetadata((prev) => ({
        ...prev,
        wordCount: words,
        characterCount: text.length,
      }));
    }
  }, [editor]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+S: Save
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave();
      }
      // Ctrl+P: Print
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        handlePrint();
      }
      // Escape: Close Backstage
      if (e.key === 'Escape' && isBackstageOpen) {
        setIsBackstageOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBackstageOpen, editor]);

  const handleSave = () => {
    if (!editor) return;
    const content = editor.getHTML();
    const docData = {
      title: metadata.title,
      pageSetup,
      content,
      savedAt: new Date().toISOString(),
    };

    // Save to localStorage as quick local persistence
    localStorage.setItem(`lxoffice_doc_${metadata.title}`, JSON.stringify(docData));

    // Offer instant download of .osdoc native format
    const blob = new Blob([JSON.stringify(docData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${metadata.title}.osdoc`;
    a.click();
    URL.revokeObjectURL(url);

    setMetadata((prev) => ({ ...prev, saved: true }));
  };

  const handleSaveAs = () => {
    const newTitle = prompt('Save Document As:', metadata.title);
    if (newTitle) {
      setMetadata((prev) => ({ ...prev, title: newTitle }));
      setTimeout(handleSave, 100);
    }
  };

  const handleNewDocument = () => {
    if (editor) {
      editor.commands.setContent('<h1>New Document</h1><p>Start typing here...</p>');
      setMetadata({
        title: 'Document' + Math.floor(Math.random() * 100 + 1),
        saved: true,
        pageCount: 1,
        wordCount: 5,
        characterCount: 30,
        lastModified: new Date(),
      });
    }
  };

  const handleOpenDocument = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.osdoc,.json,.txt,.html';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const raw = event.target?.result as string;
          if (file.name.endsWith('.osdoc') || file.name.endsWith('.json')) {
            const parsed = JSON.parse(raw);
            if (parsed.content && editor) {
              editor.commands.setContent(parsed.content);
              if (parsed.pageSetup) setPageSetup(parsed.pageSetup);
              setMetadata((prev) => ({
                ...prev,
                title: parsed.title || file.name.replace(/\.[^/.]+$/, ''),
                saved: true,
                filePath: file.name,
              }));
              setIsBackstageOpen(false);
              return;
            }
          }
          if (editor) {
            editor.commands.setContent(raw);
            setMetadata((prev) => ({
              ...prev,
              title: file.name.replace(/\.[^/.]+$/, ''),
              saved: true,
              filePath: file.name,
            }));
            setIsBackstageOpen(false);
          }
        } catch (err) {
          alert('Error opening document: ' + err);
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPdf = () => {
    window.print();
  };

  const handleUndo = () => {
    if (editor) editor.chain().focus().undo().run();
  };

  const handleRedo = () => {
    if (editor) editor.chain().focus().redo().run();
  };

  const canUndo = editor?.can().undo() ?? false;
  const canRedo = editor?.can().redo() ?? false;

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#f3f2f1] font-fluent select-none">
      {/* 1. Word Title Bar & Quick Access Toolbar */}
      <TitleBar
        title={metadata.title}
        isSaved={metadata.saved}
        onSave={handleSave}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={canUndo}
        canRedo={canRedo}
      />

      {/* 2. Microsoft Word Ribbon System */}
      <Ribbon
        editor={editor}
        onOpenFileMenu={() => setIsBackstageOpen(true)}
        pageSetup={pageSetup}
        onUpdatePageSetup={(updates) => setPageSetup((prev) => ({ ...prev, ...updates }))}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        showRuler={showRuler}
        onToggleRuler={() => setShowRuler(!showRuler)}
        zoom={zoom}
        onChangeZoom={setZoom}
      />

      {/* 3. Horizontal Interactive Ruler */}
      {showRuler && viewMode === 'print' && (
        <HorizontalRuler
          pageWidth={pageSetup.paperSize === 'a4' ? 794 : 816}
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
      />

      {/* 5. Bottom Status Bar */}
      <StatusBar
        pageCount={metadata.pageCount}
        currentPage={1}
        wordCount={metadata.wordCount}
        characterCount={metadata.characterCount}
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
        onNewDocument={handleNewDocument}
        onOpenDocument={handleOpenDocument}
        onSaveDocument={handleSave}
        onSaveAsDocument={handleSaveAs}
        onPrintDocument={handlePrint}
        onExportPdf={handleExportPdf}
      />
    </div>
  );
};

export default App;
