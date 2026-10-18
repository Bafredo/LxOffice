import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  FilePlus,
  FolderOpen,
  Folder,
  Info,
  Save,
  Printer,
  Download,
  Settings,
  FileText,
  File,
  User,
  Clock,
  HardDrive,
  Cloud,
  Pin,
  PinOff,
  Trash2,
  CheckCircle2,
  Search,
  ExternalLink,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  ArrowUp,
  RefreshCw,
  Home as HomeIcon,
  Monitor,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { DocumentMetadata, PageSetup } from '../../types';
import { OverlayPortal, overlayLayers } from '../Overlay/Overlay';
import { DocumentTemplate } from '../../templates';
import { AppSettings, defaultAppSettings } from '../../settings';
import {
  getRecentDocuments,
  RecentDocumentItem,
  togglePinRecent,
  removeRecentDocument,
  clearRecentDocuments,
} from '../../recentDocuments';
import {
  getAccountProfile,
  signInWithProvider,
  signOutAccount,
  UserProfile,
  sampleCloudDocuments,
  CloudDocument,
} from '../../account';
import {
  exportFormatList,
  ExportFormatType,
  executeExportFormat,
} from '../../exportFormats';
import { pageDimensions } from '../../pageGeometry';
import {
  invokeGetSystemLocations,
  invokeListDirectory,
  SystemLocations,
  DirectoryListing,
  FsEntry,
} from '../../commands/engineBridge';

export type { AppSettings };
export { defaultAppSettings };

export type BackstageTab =
  | 'new'
  | 'open'
  | 'info'
  | 'save'
  | 'saveas'
  | 'print'
  | 'export'
  | 'account'
  | 'options';

interface BackstageViewProps {
  isOpen: boolean;
  onClose: () => void;
  metadata: DocumentMetadata;
  pageSetup: PageSetup;
  onUpdatePageSetup?: (pageSetup: Partial<PageSetup>) => void;
  settings: AppSettings;
  onUpdateSettings: (settings: Partial<AppSettings>) => void;
  onNewDocument: (template?: DocumentTemplate) => boolean;
  onOpenDocument: () => void;
  onOpenDocumentFromPath?: (path: string) => void;
  onOpenRecentDocument?: (doc: RecentDocumentItem | CloudDocument) => void;
  onSaveDocument: () => Promise<boolean> | void;
  onSaveAsDocument: (targetPath?: string) => Promise<boolean> | void;
  onPrintDocument: () => void;
  onExportPdf: () => void;
  onBrowseFileCommands: () => void;
  documentContent?: string;
}

export const BackstageView: React.FC<BackstageViewProps> = ({
  isOpen,
  onClose,
  metadata,
  pageSetup,
  onUpdatePageSetup,
  settings,
  onUpdateSettings,
  onNewDocument,
  onOpenDocument,
  onOpenDocumentFromPath,
  onOpenRecentDocument,
  onSaveDocument,
  onSaveAsDocument,
  onPrintDocument,
  onExportPdf,
  onBrowseFileCommands,
  documentContent = '',
}) => {
  const [activeBackstageTab, setActiveBackstageTab] = useState<BackstageTab>('new');

  // Open Tab Sub-Navigation
  const [openSubTab, setOpenSubTab] = useState<'recent' | 'thispc' | 'cloud'>('recent');
  const [recentSearch, setRecentSearch] = useState('');
  const [recentFilter, setRecentFilter] = useState<'all' | 'pinned'>('all');
  const [recents, setRecents] = useState<RecentDocumentItem[]>([]);

  // Save As State
  const [saveAsFileName, setSaveAsFileName] = useState(metadata.title || 'Document');
  const [saveAsFormat, setSaveAsFormat] = useState<'docx' | 'osdoc' | 'json' | 'txt'>('docx');
  const [saveAsSaving, setSaveAsSaving] = useState(false);
  const [saveAsMessage, setSaveAsMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (metadata.title) {
      setSaveAsFileName(metadata.title);
    }
  }, [metadata.title]);

  // This PC Directory Browser State
  const [systemLocations, setSystemLocations] = useState<SystemLocations | null>(null);
  const [currentBrowsePath, setCurrentBrowsePath] = useState<string>('');
  const [directoryListing, setDirectoryListing] = useState<DirectoryListing | null>(null);
  const [browseLoading, setBrowseLoading] = useState(false);
  const [browseError, setBrowseError] = useState<string | null>(null);
  const [browseSearch, setBrowseSearch] = useState('');

  // Account State
  const [account, setAccount] = useState<UserProfile>(getAccountProfile);

  // Export State
  const [selectedExportFormat, setSelectedExportFormat] = useState<ExportFormatType>('pdf');
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  // Print Screen Settings
  const [printCopies, setPrintCopies] = useState(1);
  const [selectedPrinter, setSelectedPrinter] = useState('Default System Printer');
  const [printPageRange, setPrintPageRange] = useState<'all' | 'current' | 'custom'>('all');
  const [customRangeText, setCustomRangeText] = useState('1');
  const [printOrientation, setPrintOrientation] = useState<'portrait' | 'landscape'>(pageSetup.orientation);
  const [printPaperSize, setPrintPaperSize] = useState<'a4' | 'letter' | 'legal'>(pageSetup.paperSize as any);
  const [printPreviewPage, setPrintPreviewPage] = useState(1);
  const [printZoom, setPrintZoom] = useState(85);

  useEffect(() => {
    if (isOpen) {
      setRecents(getRecentDocuments());
      setAccount(getAccountProfile());
      setPrintOrientation(pageSetup.orientation);
      setPrintPaperSize(pageSetup.paperSize as any);
    }
  }, [isOpen, pageSetup]);

  const loadDirectory = async (targetPath: string) => {
    if (!targetPath) return;
    setBrowseLoading(true);
    setBrowseError(null);
    try {
      const listing = await invokeListDirectory(targetPath);
      setDirectoryListing(listing);
      setCurrentBrowsePath(listing.current_path);
    } catch (err) {
      setBrowseError(err instanceof Error ? err.message : String(err));
    } finally {
      setBrowseLoading(false);
    }
  };

  useEffect(() => {
    if (
      isOpen &&
      ((activeBackstageTab === 'open' && openSubTab === 'thispc') || activeBackstageTab === 'saveas')
    ) {
      if (!systemLocations) {
        invokeGetSystemLocations().then((locs) => {
          setSystemLocations(locs);
          const initial = currentBrowsePath || locs.documents || locs.home || locs.current_dir;
          setCurrentBrowsePath(initial);
          loadDirectory(initial);
        });
      } else if (!directoryListing) {
        const initial = currentBrowsePath || systemLocations.documents || systemLocations.home;
        loadDirectory(initial);
      }
    }
  }, [isOpen, activeBackstageTab, openSubTab, systemLocations]);

  const handleSaveAsConfirm = async () => {
    if (!saveAsFileName.trim()) return;
    setSaveAsSaving(true);
    setSaveAsMessage(null);
    try {
      let finalName = saveAsFileName.trim();
      const expectedExt = `.${saveAsFormat}`;
      if (!finalName.toLowerCase().endsWith(expectedExt)) {
        finalName = finalName.replace(/\.[a-zA-Z0-9]+$/, '') + expectedExt;
      }
      const targetDir = currentBrowsePath || (systemLocations ? systemLocations.documents : '');
      const fullPath = targetDir ? `${targetDir.replace(/\/+$/, '')}/${finalName}` : undefined;
      const ok = await onSaveAsDocument(fullPath);
      if (ok !== false) {
        onClose();
      }
    } catch (err) {
      setSaveAsMessage({
        type: 'error',
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setSaveAsSaving(false);
    }
  };

  const handleBrowseOsSaveDialog = async () => {
    setSaveAsSaving(true);
    setSaveAsMessage(null);
    try {
      const ok = await onSaveAsDocument(undefined);
      if (ok !== false) {
        onClose();
      }
    } catch (err) {
      setSaveAsMessage({
        type: 'error',
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setSaveAsSaving(false);
    }
  };

  const handleSaveDocumentClick = async () => {
    if (metadata.filePath) {
      const ok = await onSaveDocument();
      if (ok !== false) {
        onClose();
      }
    } else {
      setActiveBackstageTab('saveas');
    }
  };

  const handleEntryClick = (entry: FsEntry) => {
    if (entry.is_dir) {
      loadDirectory(entry.path);
    } else if (entry.is_supported_document) {
      if (onOpenDocumentFromPath) {
        onOpenDocumentFromPath(entry.path);
      } else if (onOpenRecentDocument) {
        onOpenRecentDocument({
          id: `fs-${Date.now()}`,
          title: entry.name,
          filePath: entry.path,
          lastOpened: 'Just now',
        });
      }
      onClose();
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const formatDate = (ms: number): string => {
    if (!ms) return '';
    return new Date(ms).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getBreadcrumbSegments = (fullPath: string) => {
    if (!fullPath) return [];
    const isWin = fullPath.includes('\\');
    const sep = isWin ? '\\' : '/';
    const parts = fullPath.split(sep).filter(Boolean);
    const segments: { label: string; path: string }[] = [];

    if (!isWin) {
      segments.push({ label: '/', path: '/' });
    }

    let currentAccum = '';
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (isWin && i === 0) {
        currentAccum = part + '\\';
      } else {
        currentAccum = isWin ? `${currentAccum}${part}\\` : `${currentAccum}/${part}`.replace('//', '/');
      }
      segments.push({ label: part, path: currentAccum });
    }
    return segments;
  };

  if (!isOpen) return null;

  const handleTogglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = togglePinRecent(id);
    setRecents(updated);
  };

  const handleRemoveRecent = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = removeRecentDocument(id);
    setRecents(updated);
  };

  const handleClearRecents = () => {
    if (window.confirm('Clear all unpinned recent documents?')) {
      const updated = clearRecentDocuments();
      setRecents(updated);
    }
  };

  const handleSignIn = (provider: 'google' | 'github' | 'lxoffice') => {
    const updated = signInWithProvider(provider);
    setAccount(updated);
  };

  const handleSignOut = () => {
    const updated = signOutAccount();
    setAccount(updated);
  };

  const handleExecuteExport = async () => {
    setExporting(true);
    setExportMessage(null);
    try {
      const success = await executeExportFormat(
        selectedExportFormat,
        metadata.title,
        documentContent,
        pageSetup
      );
      if (success) {
        setExportMessage('Export completed successfully!');
        window.setTimeout(() => setExportMessage(null), 4000);
      }
    } catch (err) {
      setExportMessage(`Export failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setExporting(false);
    }
  };

  const handleExecutePrint = () => {
    onClose();
    window.setTimeout(() => {
      window.print();
    }, 150);
  };

  const filteredRecents = recents.filter((item) => {
    if (recentFilter === 'pinned' && !item.isPinned) return false;
    if (recentSearch.trim()) {
      const q = recentSearch.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        (item.filePath && item.filePath.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const selectedFormatOption = exportFormatList.find((f) => f.id === selectedExportFormat)!;
  const previewDim = pageDimensions({
    ...pageSetup,
    orientation: printOrientation,
    paperSize: printPaperSize as any,
  });

  return (
    <OverlayPortal>
      <div
        style={{ zIndex: overlayLayers.pane }}
        className="fixed inset-0 flex bg-[#f3f2f1] text-[#242424] font-fluent select-none"
      >
        {/* Left Rail (Office Word Blue) */}
        <aside className="w-56 bg-[#104a9b] text-white flex flex-col justify-between py-4 shadow-xl z-20 shrink-0">
          <div className="flex flex-col">
            {/* Back button */}
            <button
              onClick={onClose}
              className="flex items-center space-x-3 px-6 py-3 hover:bg-white/10 text-white font-medium mb-3 transition-colors text-left"
            >
              <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
                <ArrowLeft className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm">Back</span>
            </button>

            {/* Navigation Items (Home removed per user request) */}
            <nav className="flex flex-col space-y-0.5 text-sm">
              <button
                onClick={() => setActiveBackstageTab('new')}
                className={`flex items-center space-x-3 px-6 py-2.5 text-left transition-colors ${
                  activeBackstageTab === 'new'
                    ? 'bg-[#185abd] font-semibold border-l-4 border-white'
                    : 'hover:bg-white/10'
                }`}
              >
                <FilePlus className="w-4 h-4" />
                <span>New</span>
              </button>

              <button
                onClick={() => setActiveBackstageTab('open')}
                className={`flex items-center space-x-3 px-6 py-2.5 text-left transition-colors ${
                  activeBackstageTab === 'open'
                    ? 'bg-[#185abd] font-semibold border-l-4 border-white'
                    : 'hover:bg-white/10'
                }`}
              >
                <FolderOpen className="w-4 h-4" />
                <span>Open</span>
              </button>

              <button
                onClick={() => setActiveBackstageTab('info')}
                className={`flex items-center space-x-3 px-6 py-2.5 text-left transition-colors ${
                  activeBackstageTab === 'info'
                    ? 'bg-[#185abd] font-semibold border-l-4 border-white'
                    : 'hover:bg-white/10'
                }`}
              >
                <Info className="w-4 h-4" />
                <span>Info</span>
              </button>

              <div className="h-[1px] bg-white/20 my-2 mx-4" />

              <button
                onClick={handleSaveDocumentClick}
                className="flex items-center space-x-3 px-6 py-2.5 text-left hover:bg-white/10 transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>Save</span>
              </button>

              <button
                onClick={() => setActiveBackstageTab('saveas')}
                className={`flex items-center space-x-3 px-6 py-2.5 text-left transition-colors ${
                  activeBackstageTab === 'saveas'
                    ? 'bg-[#185abd] font-semibold border-l-4 border-white'
                    : 'hover:bg-white/10'
                }`}
              >
                <Save className="w-4 h-4" />
                <span>Save As</span>
              </button>

              <button
                onClick={() => setActiveBackstageTab('print')}
                className={`flex items-center space-x-3 px-6 py-2.5 text-left transition-colors ${
                  activeBackstageTab === 'print'
                    ? 'bg-[#185abd] font-semibold border-l-4 border-white'
                    : 'hover:bg-white/10'
                }`}
              >
                <Printer className="w-4 h-4" />
                <span>Print</span>
              </button>

              <button
                onClick={() => setActiveBackstageTab('export')}
                className={`flex items-center space-x-3 px-6 py-2.5 text-left transition-colors ${
                  activeBackstageTab === 'export'
                    ? 'bg-[#185abd] font-semibold border-l-4 border-white'
                    : 'hover:bg-white/10'
                }`}
              >
                <Download className="w-4 h-4" />
                <span>Export</span>
              </button>

              <button
                onClick={onClose}
                className="flex items-center space-x-3 px-6 py-2.5 text-left hover:bg-white/10 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Close</span>
              </button>
            </nav>
          </div>

          {/* Bottom Rail items */}
          <div className="flex flex-col space-y-0.5 text-sm px-4">
            <button
              onClick={() => setActiveBackstageTab('account')}
              className={`flex items-center space-x-3 px-3 py-2 text-left rounded transition-colors text-xs ${
                activeBackstageTab === 'account'
                  ? 'bg-[#185abd] text-white font-semibold'
                  : 'hover:bg-white/10 text-white/80'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Account</span>
            </button>

            <button
              onClick={() => setActiveBackstageTab('options')}
              className={`flex items-center space-x-3 px-3 py-2 text-left rounded transition-colors text-xs ${
                activeBackstageTab === 'options'
                  ? 'bg-[#185abd] text-white font-semibold'
                  : 'hover:bg-white/10 text-white/80'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Options & About</span>
            </button>

            <button
              onClick={onBrowseFileCommands}
              className="flex items-center space-x-3 px-3 py-2 text-left hover:bg-white/10 rounded transition-colors text-xs text-white/80"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>All commands</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-white flex flex-col">
          {/* 1. NEW TAB */}
          {activeBackstageTab === 'new' && (
            <div className="p-12 max-w-5xl">
              <h1 className="text-2xl font-light text-slate-800 mb-6">New Document</h1>

              <div className="mb-10">
                <h2 className="text-base font-semibold text-slate-700 mb-4">Featured Templates</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {/* Blank Document */}
                  <div
                    onClick={() => {
                      if (onNewDocument('blank')) onClose();
                    }}
                    className="group cursor-pointer flex flex-col items-center"
                  >
                    <div className="w-full aspect-[3/4] bg-white border-2 border-slate-300 rounded shadow-sm hover:border-[#185abd] hover:shadow-md transition-all flex items-center justify-center p-4">
                      <FilePlus className="w-10 h-10 text-slate-400 group-hover:text-[#185abd] transition-colors" />
                    </div>
                    <span className="text-xs font-medium text-slate-800 mt-2">Blank document</span>
                  </div>

                  {/* Business Report */}
                  <div
                    onClick={() => {
                      if (onNewDocument('report')) onClose();
                    }}
                    className="group cursor-pointer flex flex-col items-center"
                  >
                    <div className="w-full aspect-[3/4] bg-slate-50 border border-slate-200 rounded shadow-sm hover:border-[#185abd] hover:shadow-md transition-all p-3 flex flex-col justify-between">
                      <div className="w-full h-3 bg-[#185abd] rounded-sm mb-2" />
                      <div className="space-y-1.5 flex-1">
                        <div className="w-3/4 h-2 bg-slate-200 rounded" />
                        <div className="w-full h-1.5 bg-slate-200 rounded" />
                        <div className="w-5/6 h-1.5 bg-slate-200 rounded" />
                      </div>
                    </div>
                    <span className="text-xs font-medium text-slate-800 mt-2">Business Report</span>
                  </div>

                  {/* Modern Resume */}
                  <div
                    onClick={() => {
                      if (onNewDocument('resume')) onClose();
                    }}
                    className="group cursor-pointer flex flex-col items-center"
                  >
                    <div className="w-full aspect-[3/4] bg-slate-50 border border-slate-200 rounded shadow-sm hover:border-[#185abd] hover:shadow-md transition-all p-3 flex flex-col justify-between">
                      <div className="flex space-x-2 mb-2">
                        <div className="w-6 h-6 rounded-full bg-slate-300" />
                        <div className="flex-1 space-y-1">
                          <div className="w-full h-2 bg-slate-300 rounded" />
                          <div className="w-1/2 h-1.5 bg-slate-200 rounded" />
                        </div>
                      </div>
                      <div className="space-y-1 flex-1">
                        <div className="w-full h-1 bg-slate-200 rounded" />
                        <div className="w-full h-1 bg-slate-200 rounded" />
                      </div>
                    </div>
                    <span className="text-xs font-medium text-slate-800 mt-2">Modern Resume</span>
                  </div>

                  {/* Executive Letter */}
                  <div
                    onClick={() => {
                      if (onNewDocument('letter')) onClose();
                    }}
                    className="group cursor-pointer flex flex-col items-center"
                  >
                    <div className="w-full aspect-[3/4] bg-slate-50 border border-slate-200 rounded shadow-sm hover:border-[#185abd] hover:shadow-md transition-all p-3 flex flex-col">
                      <div className="w-1/2 h-2.5 bg-blue-700 rounded mb-3" />
                      <div className="space-y-1.5">
                        <div className="w-full h-1 bg-slate-200 rounded" />
                        <div className="w-full h-1 bg-slate-200 rounded" />
                        <div className="w-3/4 h-1 bg-slate-200 rounded" />
                      </div>
                    </div>
                    <span className="text-xs font-medium text-slate-800 mt-2">Executive Letter</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. DEDICATED OPEN TAB */}
          {activeBackstageTab === 'open' && (
            <div className="flex-1 flex overflow-hidden">
              {/* Open Sub-Navigation Sidebar */}
              <div className="w-64 border-r border-slate-200 bg-[#faf9f8] p-4 flex flex-col space-y-1 shrink-0">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">
                  Open Document
                </h2>
                <button
                  onClick={() => setOpenSubTab('recent')}
                  className={`flex items-center space-x-3 px-3 py-2.5 rounded text-sm transition-colors text-left ${
                    openSubTab === 'recent'
                      ? 'bg-white font-semibold text-[#185abd] shadow-sm border border-slate-200'
                      : 'hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <Clock className="w-4 h-4 text-[#185abd]" />
                  <span>Recent</span>
                </button>

                <button
                  onClick={() => setOpenSubTab('thispc')}
                  className={`flex items-center space-x-3 px-3 py-2.5 rounded text-sm transition-colors text-left ${
                    openSubTab === 'thispc'
                      ? 'bg-white font-semibold text-[#185abd] shadow-sm border border-slate-200'
                      : 'hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <HardDrive className="w-4 h-4 text-emerald-600" />
                  <span>This PC</span>
                </button>

                <button
                  onClick={() => setOpenSubTab('cloud')}
                  className={`flex items-center space-x-3 px-3 py-2.5 rounded text-sm transition-colors text-left ${
                    openSubTab === 'cloud'
                      ? 'bg-white font-semibold text-[#185abd] shadow-sm border border-slate-200'
                      : 'hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <Cloud className="w-4 h-4 text-sky-500" />
                  <span>Cloud Storage</span>
                </button>
              </div>

              {/* Open Sub-View Content */}
              <div className="flex-1 overflow-y-auto p-8 bg-white">
                {/* RECENT SUB-TAB */}
                {openSubTab === 'recent' && (
                  <div className="max-w-4xl space-y-6">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                      <div>
                        <h1 className="text-2xl font-light text-slate-800">Recent Documents</h1>
                        <p className="text-xs text-slate-500 mt-1">
                          Pick up right where you left off from your recent editing sessions.
                        </p>
                      </div>

                      <div className="flex items-center space-x-2">
                        <div className="relative">
                          <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
                          <input
                            type="text"
                            placeholder="Filter recents..."
                            value={recentSearch}
                            onChange={(e) => setRecentSearch(e.target.value)}
                            className="text-xs border border-slate-300 rounded-full pl-8 pr-3 py-1.5 w-48 focus:outline-none focus:ring-1 focus:ring-[#185abd]"
                          />
                        </div>

                        <button
                          onClick={() => setRecentFilter(recentFilter === 'all' ? 'pinned' : 'all')}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors flex items-center space-x-1 ${
                            recentFilter === 'pinned'
                              ? 'bg-blue-50 border-[#185abd] text-[#185abd]'
                              : 'border-slate-300 hover:bg-slate-100 text-slate-600'
                          }`}
                        >
                          <Pin className="w-3.5 h-3.5" />
                          <span>Pinned</span>
                        </button>

                        <button
                          onClick={handleClearRecents}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors"
                          title="Clear all recents"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {filteredRecents.length === 0 ? (
                        <div className="text-center py-12 text-slate-400 text-sm">
                          No recent documents found matching your filter.
                        </div>
                      ) : (
                        filteredRecents.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => {
                              onOpenRecentDocument?.(item);
                              onClose();
                            }}
                            className="group flex items-center justify-between py-3.5 px-3 hover:bg-slate-50 rounded-lg cursor-pointer transition-all border border-transparent hover:border-slate-200"
                          >
                            <div className="flex items-start space-x-3.5 min-w-0">
                              <div className="p-2 bg-blue-50 text-[#185abd] rounded mt-0.5 group-hover:bg-[#185abd] group-hover:text-white transition-colors">
                                <FileText className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-slate-800 group-hover:text-[#185abd] truncate">
                                  {item.title}
                                </div>
                                <div className="text-xs text-slate-400 truncate mt-0.5">
                                  {item.filePath || 'LxOffice Cloud Document'}
                                </div>
                                {item.previewSnippet && (
                                  <div className="text-[11px] text-slate-500 mt-1 line-clamp-1 italic">
                                    "{item.previewSnippet}"
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center space-x-3 shrink-0 ml-4">
                              <span className="text-xs text-slate-400">{item.lastOpened}</span>
                              <button
                                onClick={(e) => handleTogglePin(item.id, e)}
                                className={`p-1.5 rounded transition-colors ${
                                  item.isPinned
                                    ? 'text-[#185abd] bg-blue-50'
                                    : 'text-slate-300 hover:text-slate-600'
                                }`}
                                title={item.isPinned ? 'Unpin' : 'Pin to list'}
                              >
                                {item.isPinned ? (
                                  <Pin className="w-4 h-4 fill-[#185abd]" />
                                ) : (
                                  <Pin className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                onClick={(e) => handleRemoveRecent(item.id, e)}
                                className="p-1.5 text-slate-300 hover:text-red-500 rounded transition-colors opacity-0 group-hover:opacity-100"
                                title="Remove from list"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* THIS PC SUB-TAB - IN-APP DIRECTORY TREE EXPLORER */}
                {openSubTab === 'thispc' && (
                  <div className="max-w-5xl space-y-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between pb-3 border-b border-slate-200 gap-3">
                      <div>
                        <h1 className="text-2xl font-light text-slate-800">This PC</h1>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Browse folders and open documents directly from your filesystem.
                        </p>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            onOpenDocument();
                            onClose();
                          }}
                          className="px-3 py-1.5 rounded text-xs font-medium border border-slate-300 hover:bg-slate-100 text-slate-700 flex items-center space-x-1.5 transition-colors shadow-sm"
                          title="Open with OS File Dialog"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                          <span>Browse via OS Dialog</span>
                        </button>
                      </div>
                    </div>

                    {/* Quick Access Location Pills */}
                    {systemLocations && (
                      <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
                          Quick:
                        </span>
                        {[
                          { label: 'Documents', path: systemLocations.documents, icon: FileText },
                          { label: 'Desktop', path: systemLocations.desktop, icon: Monitor },
                          { label: 'Downloads', path: systemLocations.downloads, icon: Download },
                          { label: 'Home', path: systemLocations.home, icon: HomeIcon },
                          { label: 'Project', path: systemLocations.current_dir, icon: FolderOpen },
                          { label: 'Root (/)', path: systemLocations.root, icon: HardDrive },
                        ].map((loc) => {
                          const isActive = currentBrowsePath === loc.path;
                          const IconComp = loc.icon;
                          return (
                            <button
                              key={loc.label}
                              onClick={() => loadDirectory(loc.path)}
                              className={`px-2.5 py-1 rounded-full border flex items-center space-x-1.5 shrink-0 transition-all ${
                                isActive
                                  ? 'bg-[#185abd] text-white border-[#185abd] font-medium shadow-sm'
                                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                              }`}
                            >
                              <IconComp className="w-3 h-3" />
                              <span>{loc.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Path & Breadcrumbs Navigation Bar */}
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 flex items-center justify-between gap-3 shadow-sm">
                      <div className="flex items-center space-x-1.5 min-w-0 flex-1">
                        <button
                          onClick={() => {
                            if (directoryListing?.parent_path) {
                              loadDirectory(directoryListing.parent_path);
                            }
                          }}
                          disabled={!directoryListing?.parent_path}
                          className="p-1.5 rounded hover:bg-slate-200 disabled:opacity-40 disabled:hover:bg-transparent text-slate-600 transition-colors shrink-0"
                          title="Go Up to Parent Directory"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => loadDirectory(currentBrowsePath)}
                          disabled={browseLoading}
                          className="p-1.5 rounded hover:bg-slate-200 text-slate-600 transition-colors shrink-0"
                          title="Refresh Folder"
                        >
                          <RefreshCw className={`w-4 h-4 ${browseLoading ? 'animate-spin text-[#185abd]' : ''}`} />
                        </button>

                        {/* Breadcrumbs Trail */}
                        <div className="flex items-center space-x-1 text-xs overflow-x-auto min-w-0 px-1 py-0.5">
                          {getBreadcrumbSegments(currentBrowsePath).map((seg, idx, arr) => {
                            const isLast = idx === arr.length - 1;
                            return (
                              <React.Fragment key={seg.path}>
                                <button
                                  onClick={() => loadDirectory(seg.path)}
                                  className={`px-1.5 py-0.5 rounded transition-colors whitespace-nowrap ${
                                    isLast
                                      ? 'font-bold text-[#185abd] bg-blue-50/70'
                                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                                  }`}
                                >
                                  {seg.label}
                                </button>
                                {!isLast && <span className="text-slate-300 select-none">/</span>}
                              </React.Fragment>
                            );
                          })}
                        </div>
                      </div>

                      {/* Filter Search */}
                      <div className="relative shrink-0">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                        <input
                          type="text"
                          placeholder="Filter folder..."
                          value={browseSearch}
                          onChange={(e) => setBrowseSearch(e.target.value)}
                          className="text-xs border border-slate-300 rounded-md pl-8 pr-3 py-1 w-40 focus:outline-none focus:ring-1 focus:ring-[#185abd] bg-white"
                        />
                      </div>
                    </div>

                    {/* Directory Contents Table / List */}
                    <div className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
                      {browseError && (
                        <div className="p-6 bg-red-50 text-red-700 flex items-center justify-between text-xs border-b border-red-200">
                          <div className="flex items-center space-x-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{browseError}</span>
                          </div>
                          {systemLocations && (
                            <button
                              onClick={() => loadDirectory(systemLocations.home)}
                              className="px-3 py-1 bg-white border border-red-300 text-red-700 rounded hover:bg-red-100 font-medium"
                            >
                              Go to Home
                            </button>
                          )}
                        </div>
                      )}

                      {browseLoading && (
                        <div className="py-16 flex flex-col items-center justify-center text-slate-400 space-y-2">
                          <Loader2 className="w-6 h-6 animate-spin text-[#185abd]" />
                          <span className="text-xs">Reading directory...</span>
                        </div>
                      )}

                      {!browseLoading && !browseError && directoryListing && (
                        <div>
                          {/* Table Header */}
                          <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider select-none">
                            <div className="col-span-6">Name</div>
                            <div className="col-span-3">Type</div>
                            <div className="col-span-1 text-right">Size</div>
                            <div className="col-span-2 text-right">Date Modified</div>
                          </div>

                          {/* Table Body */}
                          <div className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto">
                            {directoryListing.entries.filter((e) =>
                              browseSearch ? e.name.toLowerCase().includes(browseSearch.toLowerCase()) : true
                            ).length === 0 ? (
                              <div className="text-center py-12 text-slate-400 text-xs">
                                No matching folders or documents in this directory.
                              </div>
                            ) : (
                              directoryListing.entries
                                .filter((e) =>
                                  browseSearch ? e.name.toLowerCase().includes(browseSearch.toLowerCase()) : true
                                )
                                .map((entry) => {
                                  const isDoc = entry.is_supported_document;
                                  return (
                                    <div
                                      key={entry.path}
                                      onClick={() => handleEntryClick(entry)}
                                      className={`grid grid-cols-12 gap-2 px-4 py-2.5 items-center transition-colors text-xs select-none ${
                                        entry.is_dir
                                          ? 'hover:bg-amber-50/50 cursor-pointer text-slate-800'
                                          : isDoc
                                          ? 'hover:bg-blue-50/60 cursor-pointer font-medium text-slate-900 group'
                                          : 'opacity-50 text-slate-400 cursor-not-allowed'
                                      }`}
                                      title={
                                        entry.is_dir
                                          ? `Open folder ${entry.name}`
                                          : isDoc
                                          ? `Open document ${entry.name}`
                                          : 'Unsupported file format'
                                      }
                                    >
                                      {/* Name Column */}
                                      <div className="col-span-6 flex items-center space-x-2.5 min-w-0 pr-2">
                                        {entry.is_dir ? (
                                          <Folder className="w-4 h-4 text-amber-500 fill-amber-100 shrink-0" />
                                        ) : entry.extension === 'docx' ? (
                                          <FileText className="w-4 h-4 text-[#185abd] shrink-0" />
                                        ) : entry.extension === 'osdoc' || entry.extension === 'json' ? (
                                          <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                                        ) : entry.extension === 'md' || entry.extension === 'txt' ? (
                                          <File className="w-4 h-4 text-slate-600 shrink-0" />
                                        ) : entry.extension === 'html' || entry.extension === 'htm' ? (
                                          <File className="w-4 h-4 text-orange-500 shrink-0" />
                                        ) : (
                                          <File className="w-4 h-4 text-slate-400 shrink-0" />
                                        )}
                                        <span className="truncate group-hover:text-[#185abd]">
                                          {entry.name}
                                        </span>
                                      </div>

                                      {/* Type Column */}
                                      <div className="col-span-3 text-[11px] text-slate-500 truncate">
                                        {entry.is_dir ? (
                                          <span className="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                                            Folder
                                          </span>
                                        ) : entry.extension === 'docx' ? (
                                          <span className="text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                                            Word Document (.docx)
                                          </span>
                                        ) : entry.extension === 'osdoc' ? (
                                          <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                            LxOffice Native (.osdoc)
                                          </span>
                                        ) : entry.extension === 'json' ? (
                                          <span className="text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
                                            JSON Document
                                          </span>
                                        ) : entry.extension === 'md' ? (
                                          <span className="text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200">
                                            Markdown (.md)
                                          </span>
                                        ) : entry.extension === 'txt' ? (
                                          <span className="text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                                            Plain Text (.txt)
                                          </span>
                                        ) : entry.extension === 'html' || entry.extension === 'htm' ? (
                                          <span className="text-orange-700 bg-orange-50 px-1.5 py-0.5 rounded border border-orange-200">
                                            HTML Document
                                          </span>
                                        ) : (
                                          <span className="text-slate-400">
                                            {entry.extension ? `.${entry.extension}` : 'File'}
                                          </span>
                                        )}
                                      </div>

                                      {/* Size Column */}
                                      <div className="col-span-1 text-right text-[11px] text-slate-400">
                                        {entry.is_dir ? '—' : formatFileSize(entry.size)}
                                      </div>

                                      {/* Date Modified Column */}
                                      <div className="col-span-2 text-right text-[11px] text-slate-400">
                                        {formatDate(entry.modified_ms)}
                                      </div>
                                    </div>
                                  );
                                })
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* CLOUD STORAGE SUB-TAB */}
                {openSubTab === 'cloud' && (
                  <div className="max-w-3xl space-y-6">
                    <div>
                      <h1 className="text-2xl font-light text-slate-800">Cloud Storage</h1>
                      <p className="text-xs text-slate-500 mt-1">
                        Connect Google Drive, GitHub, or LxOffice Cloud to synchronize your files.
                      </p>
                    </div>

                    {account.signedIn ? (
                      <div className="space-y-4">
                        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            <div>
                              <div className="text-sm font-semibold text-slate-800">
                                Connected as {account.name} ({account.email})
                              </div>
                              <div className="text-xs text-slate-500">
                                Provider: {account.provider?.toUpperCase()} &bull; Storage: {account.storageUsed} of {account.storageTotal}
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => setActiveBackstageTab('account')}
                            className="text-xs text-[#185abd] hover:underline font-medium"
                          >
                            Manage Account
                          </button>
                        </div>

                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider pt-2">
                          Synchronized Cloud Documents
                        </h3>

                        <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                          {sampleCloudDocuments.map((doc) => (
                            <div
                              key={doc.id}
                              onClick={() => {
                                onOpenRecentDocument?.(doc);
                                onClose();
                              }}
                              className="p-4 hover:bg-slate-50 flex items-center justify-between cursor-pointer group"
                            >
                              <div className="flex items-center space-x-3">
                                <Cloud className="w-5 h-5 text-sky-500" />
                                <div>
                                  <div className="text-sm font-semibold text-slate-800 group-hover:text-[#185abd]">
                                    {doc.title}
                                  </div>
                                  <div className="text-xs text-slate-400 mt-0.5">
                                    {doc.provider === 'google' ? 'Google Drive' : doc.provider === 'github' ? 'GitHub Gist' : 'LxOffice Cloud'} &bull; {doc.size}
                                  </div>
                                </div>
                              </div>
                              <span className="text-xs text-slate-400">{doc.lastModified}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="p-8 border border-slate-200 rounded-xl bg-slate-50 text-center space-y-4">
                        <Cloud className="w-12 h-12 text-[#185abd] mx-auto" />
                        <div>
                          <h3 className="font-semibold text-base text-slate-800">
                            Sign in to load your cloud files
                          </h3>
                          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                            Sign in with your Google, GitHub, or LxOffice account to load and save documents directly to your cloud storage.
                          </p>
                        </div>
                        <div className="flex justify-center space-x-3 pt-2">
                          <button
                            onClick={() => handleSignIn('google')}
                            className="px-4 py-2 bg-white border border-slate-300 hover:border-slate-400 rounded text-xs font-semibold text-slate-700 shadow-sm flex items-center space-x-2"
                          >
                            <span>Sign in with Google</span>
                          </button>
                          <button
                            onClick={() => handleSignIn('github')}
                            className="px-4 py-2 bg-[#24292e] hover:bg-[#1b1f23] text-white rounded text-xs font-semibold shadow-sm flex items-center space-x-2"
                          >
                            <span>Sign in with GitHub</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SAVE AS TAB */}
          {activeBackstageTab === 'saveas' && (
            <div className="flex-1 flex flex-col overflow-hidden bg-white">
              {/* Top Title & Header */}
              <div className="p-8 pb-4 border-b border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-light text-slate-800">Save As</h1>
                    <p className="text-xs text-slate-500 mt-1">
                      Choose a folder on this PC, select a file format, and save your document.
                    </p>
                  </div>
                  <button
                    onClick={handleBrowseOsSaveDialog}
                    disabled={saveAsSaving}
                    className="px-4 py-2 border border-slate-300 hover:border-slate-400 bg-white text-slate-700 text-xs font-semibold rounded shadow-sm hover:bg-slate-50 transition-colors flex items-center space-x-2"
                  >
                    <FolderOpen className="w-4 h-4 text-[#185abd]" />
                    <span>Browse with System Dialog</span>
                  </button>
                </div>
              </div>

              {/* Middle: Explorer & File Listing */}
              <div className="flex-1 overflow-y-auto p-8 space-y-4">
                {saveAsMessage && (
                  <div
                    className={`p-3 rounded text-xs flex items-center space-x-2 ${
                      saveAsMessage.type === 'error'
                        ? 'bg-red-50 text-red-700 border border-red-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{saveAsMessage.text}</span>
                  </div>
                )}

                {/* Quick Access Location Pills */}
                {systemLocations && (
                  <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
                      Quick:
                    </span>
                    {[
                      { label: 'Documents', path: systemLocations.documents, icon: FileText },
                      { label: 'Desktop', path: systemLocations.desktop, icon: Monitor },
                      { label: 'Downloads', path: systemLocations.downloads, icon: Download },
                      { label: 'Home', path: systemLocations.home, icon: HomeIcon },
                      { label: 'Project', path: systemLocations.current_dir, icon: FolderOpen },
                      { label: 'Root (/)', path: systemLocations.root, icon: HardDrive },
                    ].map((loc) => {
                      const isActive = currentBrowsePath === loc.path;
                      const IconComp = loc.icon;
                      return (
                        <button
                          key={loc.label}
                          onClick={() => loadDirectory(loc.path)}
                          className={`px-2.5 py-1 rounded-full border flex items-center space-x-1.5 shrink-0 transition-all ${
                            isActive
                              ? 'bg-[#185abd] text-white border-[#185abd] font-medium shadow-sm'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                          }`}
                        >
                          <IconComp className="w-3 h-3" />
                          <span>{loc.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Path & Breadcrumbs Navigation Bar */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 flex items-center justify-between gap-3 shadow-sm">
                  <div className="flex items-center space-x-1.5 min-w-0 flex-1">
                    <button
                      onClick={() => {
                        if (directoryListing?.parent_path) {
                          loadDirectory(directoryListing.parent_path);
                        }
                      }}
                      disabled={!directoryListing?.parent_path}
                      className="p-1.5 rounded hover:bg-slate-200 disabled:opacity-40 disabled:hover:bg-transparent text-slate-600 transition-colors shrink-0"
                      title="Go Up to Parent Directory"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => loadDirectory(currentBrowsePath)}
                      disabled={browseLoading}
                      className="p-1.5 rounded hover:bg-slate-200 text-slate-600 transition-colors shrink-0"
                      title="Refresh Folder"
                    >
                      <RefreshCw className={`w-4 h-4 ${browseLoading ? 'animate-spin text-[#185abd]' : ''}`} />
                    </button>

                    {/* Breadcrumbs Trail */}
                    <div className="flex items-center space-x-1 text-xs overflow-x-auto min-w-0 px-1 py-0.5">
                      {getBreadcrumbSegments(currentBrowsePath).map((seg, idx, arr) => {
                        const isLast = idx === arr.length - 1;
                        return (
                          <React.Fragment key={seg.path}>
                            <button
                              onClick={() => loadDirectory(seg.path)}
                              className={`px-1.5 py-0.5 rounded transition-colors whitespace-nowrap ${
                                isLast
                                  ? 'font-bold text-[#185abd] bg-blue-50/70'
                                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                              }`}
                            >
                              {seg.label}
                            </button>
                            {!isLast && <span className="text-slate-300 select-none">/</span>}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>

                  {/* Filter Search */}
                  <div className="relative shrink-0">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                    <input
                      type="text"
                      placeholder="Filter folder..."
                      value={browseSearch}
                      onChange={(e) => setBrowseSearch(e.target.value)}
                      className="text-xs border border-slate-300 rounded-md pl-8 pr-3 py-1 w-40 focus:outline-none focus:ring-1 focus:ring-[#185abd] bg-white"
                    />
                  </div>
                </div>

                {/* Directory Contents Table */}
                <div className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
                  {browseError && (
                    <div className="p-4 bg-red-50 text-red-700 flex items-center justify-between text-xs border-b border-red-200">
                      <div className="flex items-center space-x-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{browseError}</span>
                      </div>
                      {systemLocations && (
                        <button
                          onClick={() => loadDirectory(systemLocations.documents || systemLocations.home)}
                          className="px-3 py-1 bg-white border border-red-300 text-red-700 rounded hover:bg-red-100 font-medium"
                        >
                          Go to Documents
                        </button>
                      )}
                    </div>
                  )}

                  {browseLoading && (
                    <div className="py-12 flex flex-col items-center justify-center text-slate-400 space-y-2">
                      <Loader2 className="w-6 h-6 animate-spin text-[#185abd]" />
                      <span className="text-xs">Reading folder contents...</span>
                    </div>
                  )}

                  {!browseLoading && !browseError && directoryListing && (
                    <div>
                      {/* Table Header */}
                      <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider select-none">
                        <div className="col-span-6">Name</div>
                        <div className="col-span-3">Type</div>
                        <div className="col-span-1 text-right">Size</div>
                        <div className="col-span-2 text-right">Date Modified</div>
                      </div>

                      {/* Table Body */}
                      <div className="divide-y divide-slate-100 max-h-[320px] overflow-y-auto">
                        {directoryListing.entries.filter((e) =>
                          browseSearch ? e.name.toLowerCase().includes(browseSearch.toLowerCase()) : true
                        ).length === 0 ? (
                          <div className="text-center py-10 text-slate-400 text-xs">
                            No matching items in this directory.
                          </div>
                        ) : (
                          directoryListing.entries
                            .filter((e) =>
                              browseSearch ? e.name.toLowerCase().includes(browseSearch.toLowerCase()) : true
                            )
                            .map((entry) => {
                              const isDoc = entry.is_supported_document;
                              return (
                                <div
                                  key={entry.path}
                                  onClick={() => {
                                    if (entry.is_dir) {
                                      loadDirectory(entry.path);
                                    } else {
                                      // Pre-fill file name when an existing file is clicked
                                      setSaveAsFileName(entry.name.replace(/\.[^/.]+$/, ''));
                                      const ext = (entry.extension || '').toLowerCase();
                                      if (ext === 'docx') setSaveAsFormat('docx');
                                      else if (ext === 'osdoc') setSaveAsFormat('osdoc');
                                      else if (ext === 'json') setSaveAsFormat('json');
                                      else if (ext === 'txt') setSaveAsFormat('txt');
                                    }
                                  }}
                                  className={`grid grid-cols-12 gap-2 px-4 py-2 text-xs items-center cursor-pointer transition-colors ${
                                    entry.is_dir
                                      ? 'hover:bg-amber-50/60 text-slate-800'
                                      : isDoc
                                      ? 'hover:bg-blue-50/60 text-slate-800 font-medium'
                                      : 'hover:bg-slate-50 text-slate-500'
                                  }`}
                                >
                                  <div className="col-span-6 flex items-center space-x-2.5 min-w-0 pr-2">
                                    {entry.is_dir ? (
                                      <Folder className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />
                                    ) : (
                                      <FileText className="w-4 h-4 text-[#185abd] shrink-0" />
                                    )}
                                    <span className="truncate">{entry.name}</span>
                                  </div>
                                  <div className="col-span-3 text-slate-400 text-[11px] truncate">
                                    {entry.is_dir
                                      ? 'File Folder'
                                      : entry.extension
                                      ? `${entry.extension.toUpperCase()} File`
                                      : 'File'}
                                  </div>
                                  <div className="col-span-1 text-right text-slate-400 text-[11px]">
                                    {entry.is_dir ? '--' : formatFileSize(entry.size)}
                                  </div>
                                  <div className="col-span-2 text-right text-slate-400 text-[11px]">
                                    {formatDate(entry.modified_ms)}
                                  </div>
                                </div>
                              );
                            })
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom: Save Bar (File Name, Type, Save & Cancel Buttons) */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-inner">
                <div className="flex-1 flex flex-col sm:flex-row items-center gap-3">
                  <div className="flex items-center space-x-2 w-full sm:w-auto flex-1">
                    <label className="text-xs font-semibold text-slate-700 whitespace-nowrap">File name:</label>
                    <input
                      type="text"
                      value={saveAsFileName}
                      onChange={(e) => setSaveAsFileName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void handleSaveAsConfirm();
                        }
                      }}
                      className="text-xs border border-slate-300 rounded px-3 py-1.5 flex-1 focus:outline-none focus:ring-1 focus:ring-[#185abd] bg-white font-medium text-slate-800"
                      placeholder="Document title"
                    />
                  </div>

                  <div className="flex items-center space-x-2 w-full sm:w-auto shrink-0">
                    <label className="text-xs font-semibold text-slate-700 whitespace-nowrap">Save as type:</label>
                    <select
                      value={saveAsFormat}
                      onChange={(e) => setSaveAsFormat(e.target.value as any)}
                      className="text-xs border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#185abd] bg-white font-medium text-slate-800"
                    >
                      <option value="docx">Word Document (*.docx)</option>
                      <option value="osdoc">LxOffice Document (*.osdoc)</option>
                      <option value="json">JSON Document (*.json)</option>
                      <option value="txt">Plain Text Document (*.txt)</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0 justify-end">
                  <button
                    onClick={handleSaveAsConfirm}
                    disabled={saveAsSaving || !saveAsFileName.trim()}
                    className="px-6 py-2 bg-[#185abd] hover:bg-[#12458a] text-white text-xs font-semibold rounded disabled:opacity-50 transition-colors flex items-center space-x-1.5 shadow-sm"
                  >
                    {saveAsSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>Save</span>
                  </button>

                  <button
                    onClick={onClose}
                    className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-medium rounded transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3. DEDICATED PRINT TAB */}
          {activeBackstageTab === 'print' && (
            <div className="flex-1 flex overflow-hidden">
              {/* Left Configuration Pane */}
              <div className="w-80 border-r border-slate-200 bg-[#f8f9fa] p-6 flex flex-col space-y-6 overflow-y-auto shrink-0">
                <div className="flex items-center space-x-3">
                  <button
                    onClick={handleExecutePrint}
                    className="flex-1 py-3 px-4 bg-[#185abd] hover:bg-[#104a9b] text-white rounded font-medium text-sm flex items-center justify-center space-x-2 shadow-sm transition-colors"
                  >
                    <Printer className="w-5 h-5" />
                    <span>Print</span>
                  </button>
                  <div className="w-20">
                    <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">
                      Copies
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={printCopies}
                      onChange={(e) => setPrintCopies(Math.max(1, Number(e.target.value)))}
                      className="w-full text-center border border-slate-300 rounded py-1.5 text-xs font-semibold bg-white"
                    />
                  </div>
                </div>

                {/* Printer Selector */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                    Printer
                  </label>
                  <select
                    value={selectedPrinter}
                    onChange={(e) => setSelectedPrinter(e.target.value)}
                    className="w-full border border-slate-300 rounded p-2 text-xs bg-white text-slate-800 font-medium focus:ring-1 focus:ring-[#185abd]"
                  >
                    <option value="Default System Printer">Default System Printer (Ready)</option>
                    <option value="Microsoft Print to PDF">Microsoft Print to PDF</option>
                    <option value="Save as PDF">Save as PDF Document</option>
                    <option value="LxOffice Virtual Postscript">LxOffice High-Speed Engine</option>
                  </select>
                </div>

                {/* Print Settings Section */}
                <div className="space-y-4 pt-2 border-t border-slate-200">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                    Settings
                  </label>

                  <div className="space-y-2">
                    <select
                      value={printPageRange}
                      onChange={(e) => setPrintPageRange(e.target.value as any)}
                      className="w-full border border-slate-300 rounded p-2 text-xs bg-white text-slate-800"
                    >
                      <option value="all">Print All Pages</option>
                      <option value="current">Print Current Page</option>
                      <option value="custom">Custom Range</option>
                    </select>

                    {printPageRange === 'custom' && (
                      <input
                        type="text"
                        placeholder="e.g. 1-3, 5"
                        value={customRangeText}
                        onChange={(e) => setCustomRangeText(e.target.value)}
                        className="w-full border border-slate-300 rounded px-2.5 py-1 text-xs bg-white"
                      />
                    )}
                  </div>

                  {/* Orientation */}
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600 block">Orientation</label>
                    <select
                      value={printOrientation}
                      onChange={(e) => {
                        const next = e.target.value as 'portrait' | 'landscape';
                        setPrintOrientation(next);
                        onUpdatePageSetup?.({ orientation: next });
                      }}
                      className="w-full border border-slate-300 rounded p-2 text-xs bg-white text-slate-800"
                    >
                      <option value="portrait">Portrait Orientation</option>
                      <option value="landscape">Landscape Orientation</option>
                    </select>
                  </div>

                  {/* Paper Size */}
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600 block">Paper Size</label>
                    <select
                      value={printPaperSize}
                      onChange={(e) => {
                        const next = e.target.value as any;
                        setPrintPaperSize(next);
                        onUpdatePageSetup?.({ paperSize: next });
                      }}
                      className="w-full border border-slate-300 rounded p-2 text-xs bg-white text-slate-800"
                    >
                      <option value="a4">A4 (210 x 297 mm)</option>
                      <option value="letter">Letter (8.5 x 11 in)</option>
                      <option value="legal">Legal (8.5 x 14 in)</option>
                    </select>
                  </div>

                  {/* Margins */}
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600 block">Margins</label>
                    <select
                      value={pageSetup.margins.top === 48 ? 'narrow' : 'normal'}
                      onChange={(e) => {
                        const isNarrow = e.target.value === 'narrow';
                        const m = isNarrow
                          ? { top: 48, bottom: 48, left: 48, right: 48 }
                          : { top: 96, bottom: 96, left: 96, right: 96 };
                        onUpdatePageSetup?.({ margins: m });
                      }}
                      className="w-full border border-slate-300 rounded p-2 text-xs bg-white text-slate-800"
                    >
                      <option value="normal">Normal (1.0 in / 2.54 cm)</option>
                      <option value="narrow">Narrow (0.5 in / 1.27 cm)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Right Interactive Print Preview Canvas */}
              <div className="flex-1 bg-[#e1dfdd] overflow-auto flex flex-col items-center justify-between p-6">
                {/* Print Sheet Canvas */}
                <div className="flex-1 flex items-center justify-center overflow-auto w-full">
                  <div
                    style={{
                      transform: `scale(${printZoom / 100})`,
                      transformOrigin: 'center center',
                      width: `${previewDim.width}px`,
                      minHeight: `${previewDim.height}px`,
                      paddingTop: `${pageSetup.margins.top}px`,
                      paddingBottom: `${pageSetup.margins.bottom}px`,
                      paddingLeft: `${pageSetup.margins.left}px`,
                      paddingRight: `${pageSetup.margins.right}px`,
                    }}
                    className="bg-white shadow-2xl border border-slate-300 text-[#242424] font-fluent relative select-text"
                  >
                    {/* Header line preview */}
                    <div className="border-b border-dashed border-slate-200 pb-1 mb-4 flex justify-between text-[10px] text-slate-300">
                      <span>Header</span>
                      <span>LxOffice Document</span>
                    </div>

                    {/* Document HTML Preview */}
                    <div
                      className="text-xs leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: documentContent || '<p>Blank document</p>' }}
                    />

                    {/* Footer line preview */}
                    <div className="absolute bottom-6 left-12 right-12 border-t border-dashed border-slate-200 pt-1 flex justify-between text-[10px] text-slate-300">
                      <span>Footer</span>
                      <span>Page {printPreviewPage}</span>
                    </div>
                  </div>
                </div>

                {/* Print Preview Bottom Controls */}
                <div className="bg-white border border-slate-300 rounded-full px-4 py-1.5 shadow-md flex items-center space-x-6 text-xs text-slate-700 mt-4">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setPrintPreviewPage(Math.max(1, printPreviewPage - 1))}
                      disabled={printPreviewPage <= 1}
                      className="px-2 py-0.5 rounded hover:bg-slate-100 disabled:opacity-30"
                    >
                      &larr;
                    </button>
                    <span>Page {printPreviewPage} of {metadata.pageCount || 1}</span>
                    <button
                      onClick={() => setPrintPreviewPage(Math.min(metadata.pageCount || 1, printPreviewPage + 1))}
                      disabled={printPreviewPage >= (metadata.pageCount || 1)}
                      className="px-2 py-0.5 rounded hover:bg-slate-100 disabled:opacity-30"
                    >
                      &rarr;
                    </button>
                  </div>

                  <div className="h-4 w-[1px] bg-slate-200" />

                  <div className="flex items-center space-x-2">
                    <button onClick={() => setPrintZoom(Math.max(40, printZoom - 10))}>
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-12 text-center">{printZoom}%</span>
                    <button onClick={() => setPrintZoom(Math.min(160, printZoom + 10))}>
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => setPrintZoom(85)}
                    className="hover:text-[#185abd] flex items-center space-x-1"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Fit</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 4. DEDICATED EXPORT TAB */}
          {activeBackstageTab === 'export' && (
            <div className="flex-1 flex overflow-hidden">
              {/* Format selection rail */}
              <div className="w-72 border-r border-slate-200 bg-[#f8f9fa] p-4 flex flex-col space-y-1 shrink-0">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">
                  Export Options
                </h2>
                {exportFormatList.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedExportFormat(item.id)}
                    className={`flex items-center justify-between px-3 py-3 rounded text-left transition-colors ${
                      selectedExportFormat === item.id
                        ? 'bg-white font-semibold text-[#185abd] shadow-sm border border-slate-200'
                        : 'hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <FileText className="w-4 h-4 text-[#185abd]" />
                      <span className="text-xs">{item.title}</span>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-500">
                      {item.extension}
                    </span>
                  </button>
                ))}
              </div>

              {/* Format Details & Action */}
              <div className="flex-1 p-10 bg-white overflow-y-auto">
                <div className="max-w-2xl space-y-6">
                  <div>
                    <div className="flex items-center space-x-3">
                      <h1 className="text-2xl font-light text-slate-800">
                        {selectedFormatOption.title}
                      </h1>
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-[#185abd]">
                        {selectedFormatOption.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {selectedFormatOption.description}
                    </p>
                  </div>

                  <div className="p-6 border border-slate-200 rounded-lg bg-slate-50 space-y-4">
                    <h3 className="font-semibold text-sm text-slate-800">Export Summary</h3>
                    <dl className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <dt className="text-slate-400">Target File</dt>
                        <dd className="font-mono font-medium text-slate-800 mt-0.5">
                          {metadata.title || 'Document'}{selectedFormatOption.extension}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">MIME Type</dt>
                        <dd className="font-mono text-slate-600 mt-0.5">
                          {selectedFormatOption.mimeType}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Total Pages</dt>
                        <dd className="font-medium text-slate-800 mt-0.5">{metadata.pageCount}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Total Words</dt>
                        <dd className="font-medium text-slate-800 mt-0.5">{metadata.wordCount}</dd>
                      </div>
                    </dl>
                  </div>

                  {exportMessage && (
                    <div
                      className={`p-3 rounded text-xs font-medium ${
                        exportMessage.includes('failed')
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {exportMessage}
                    </div>
                  )}

                  <button
                    onClick={handleExecuteExport}
                    disabled={exporting}
                    className="px-6 py-2.5 bg-[#185abd] hover:bg-[#104a9b] text-white rounded font-medium text-xs shadow-sm flex items-center space-x-2 transition-colors disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" />
                    <span>{exporting ? 'Exporting...' : `Export to ${selectedFormatOption.extension.toUpperCase()}`}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 5. DEDICATED ACCOUNT TAB */}
          {activeBackstageTab === 'account' && (
            <div className="p-12 max-w-4xl space-y-8">
              <div>
                <h1 className="text-2xl font-light text-slate-800 mb-2">Account</h1>
                <p className="text-xs text-slate-500">
                  Manage your user profile, cloud storage connectors, and Office personalization.
                </p>
              </div>

              {/* Profile Card */}
              <div className="p-6 border border-slate-200 rounded-lg bg-white shadow-sm flex items-start justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 rounded-full bg-[#104a9b] text-white flex items-center justify-center font-bold text-xl shadow-md">
                    {account.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h2 className="text-base font-semibold text-slate-800">{account.name}</h2>
                      {account.signedIn && (
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-bold uppercase">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{account.email}</div>
                    <div className="text-xs text-slate-400 mt-1">
                      Cloud Storage: <strong>{account.storageUsed}</strong> of {account.storageTotal}
                    </div>
                  </div>
                </div>

                <div>
                  {account.signedIn ? (
                    <button
                      onClick={handleSignOut}
                      className="px-4 py-1.5 border border-slate-300 hover:bg-slate-50 rounded text-xs font-semibold text-slate-700"
                    >
                      Sign Out
                    </button>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleSignIn('google')}
                        className="px-3 py-1.5 bg-[#185abd] text-white rounded text-xs font-semibold hover:bg-[#104a9b]"
                      >
                        Sign In
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Connected Cloud Services */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Connected Cloud Services
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {account.connectedServices.map((svc) => (
                    <div
                      key={svc.name}
                      className="p-4 border border-slate-200 rounded-lg flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-3">
                        <Cloud className="w-5 h-5 text-sky-500" />
                        <div>
                          <div className="text-xs font-semibold text-slate-800">{svc.name}</div>
                          <div className="text-[11px] text-slate-400">
                            {svc.status === 'connected' ? 'Connected &bull; Auto-sync on' : 'Available to connect'}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleSignIn(svc.type as any)}
                        className={`text-xs px-2.5 py-1 rounded font-medium ${
                          svc.status === 'connected'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'border border-slate-300 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {svc.status === 'connected' ? 'Connected' : 'Connect'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Office Theme & Personalization */}
              <div className="space-y-4 pt-4 border-t border-slate-200">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Office Theme
                </h3>
                <div className="max-w-xs space-y-1">
                  <select className="w-full border border-slate-300 rounded p-2 text-xs bg-white text-slate-800 font-medium">
                    <option value="colorful">Colorful (Default Word Blue)</option>
                    <option value="darkgray">Dark Gray</option>
                    <option value="black">Black (High Contrast)</option>
                    <option value="white">White</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* 6. INFO TAB */}
          {activeBackstageTab === 'info' && (
            <div className="p-12 max-w-5xl flex gap-12">
              <div className="flex-1 space-y-6">
                <h1 className="text-2xl font-light text-slate-800 mb-6">Info</h1>

                <div className="p-4 border border-slate-200 rounded-md bg-white shadow-sm flex items-start space-x-4">
                  <div className="p-3 bg-blue-50 text-[#185abd] rounded">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-slate-800">Protect Document</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Control what types of changes people can make to this document.
                    </p>
                  </div>
                </div>

                <div className="p-4 border border-slate-200 rounded-md bg-white shadow-sm flex items-start space-x-4">
                  <div className="p-3 bg-amber-50 text-amber-600 rounded">
                    <Info className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-slate-800">Inspect Document</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Check document for hidden properties or personal information before publishing.
                    </p>
                  </div>
                </div>

                <div className="p-4 border border-slate-200 rounded-md bg-white shadow-sm flex items-start space-x-4">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded">
                    <Save className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-slate-800">Version History</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      View and restore previous versions saved to your local storage.
                    </p>
                  </div>
                </div>
              </div>

              {/* Document Properties Sidebar */}
              <div className="w-80 border-l border-slate-200 pl-8">
                <h2 className="text-base font-semibold text-slate-800 mb-4">Properties</h2>
                <dl className="space-y-3 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <dt className="text-slate-500">Size</dt>
                    <dd className="font-medium text-slate-800">—</dd>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <dt className="text-slate-500">Pages</dt>
                    <dd className="font-medium text-slate-800">{metadata.pageCount}</dd>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <dt className="text-slate-500">Words</dt>
                    <dd className="font-medium text-slate-800">{metadata.wordCount}</dd>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <dt className="text-slate-500">Characters</dt>
                    <dd className="font-medium text-slate-800">{metadata.characterCount}</dd>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <dt className="text-slate-500">Last Modified</dt>
                    <dd className="font-medium text-slate-800">{metadata.lastModified.toLocaleDateString()}</dd>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <dt className="text-slate-500">Format</dt>
                    <dd className="font-medium text-slate-800">LxOffice Document (.osdoc / .docx)</dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {/* 7. OPTIONS & ABOUT TAB */}
          {activeBackstageTab === 'options' && (
            <div className="p-12 max-w-4xl space-y-8">
              <div>
                <h1 className="text-2xl font-light text-slate-800 mb-2">Options & About</h1>
                <p className="text-xs text-slate-500">Configure auto-saving, page defaults, and engine preferences for LxOffice Word.</p>
              </div>

              {/* Save & AutoSave Settings Card */}
              <div className="p-6 border border-slate-200 rounded-lg bg-white shadow-sm space-y-6">
                <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
                  <div className="p-2 bg-blue-50 text-[#185abd] rounded">
                    <Save className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-slate-800">Save & AutoSave Options</h2>
                    <p className="text-xs text-slate-500">Manage how and when your document changes are automatically saved.</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="flex items-start space-x-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={settings.autoSaveEnabled}
                      onChange={(e) => onUpdateSettings({ autoSaveEnabled: e.target.checked })}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-[#185abd] focus:ring-[#185abd]"
                    />
                    <div>
                      <span className="text-sm font-medium text-slate-800">AutoSave: Automatically save document changes</span>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Silently persists unsaved drafts and writes to disk in the background so work is never lost.
                      </p>
                    </div>
                  </label>

                  <div className="pl-7 flex items-center space-x-4">
                    <label htmlFor="autosave-interval" className="text-xs font-medium text-slate-700">
                      AutoSave interval:
                    </label>
                    <select
                      id="autosave-interval"
                      disabled={!settings.autoSaveEnabled}
                      value={settings.autoSaveIntervalSec}
                      onChange={(e) => onUpdateSettings({ autoSaveIntervalSec: Number(e.target.value) })}
                      className="text-xs border border-slate-300 rounded px-2.5 py-1.5 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#185abd] disabled:bg-slate-100 disabled:text-slate-400"
                    >
                      <option value={1}>Every 1 second (Ultra-frequent)</option>
                      <option value={2}>Every 2 seconds (Default Word behavior)</option>
                      <option value={5}>Every 5 seconds</option>
                      <option value={10}>Every 10 seconds</option>
                      <option value={30}>Every 30 seconds</option>
                      <option value={60}>Every 1 minute</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Page & Layout Options */}
              <div className="p-6 border border-slate-200 rounded-lg bg-white shadow-sm space-y-4">
                <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
                  <div className="p-2 bg-slate-50 text-slate-700 rounded">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-slate-800">Page Layout & Pagination</h2>
                    <p className="text-xs text-slate-500">Default sheet geometry, automatic breaking, and indentation rules.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-700">
                  <div className="p-3 bg-slate-50 rounded border border-slate-100">
                    <span className="font-semibold block text-slate-800 mb-1">Automatic Page Breaking</span>
                    <span className="text-slate-500">Automatically creates and renders a new sheet when content exceeds the configured paper height minus margins.</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded border border-slate-100">
                    <span className="font-semibold block text-slate-800 mb-1">Paragraph Indentation Step</span>
                    <span className="text-slate-500">36px (0.375 inch / 9.5 mm) per level, matching standard Word tab indentation stops.</span>
                  </div>
                </div>
              </div>

              {/* About LxOffice Engine */}
              <div className="p-6 border border-slate-200 rounded-lg bg-white shadow-sm space-y-4">
                <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
                  <div className="p-2 bg-indigo-50 text-indigo-700 rounded">
                    <Info className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-slate-800">About LxOffice Word</h2>
                    <p className="text-xs text-slate-500">High-performance Native Word Processor</p>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-slate-600">
                  <p><strong className="text-slate-800">Version:</strong> 0.1.0-alpha</p>
                  <p><strong className="text-slate-800">Core Engine:</strong> Native Rust + ProseMirror + React 18 + Tauri 2</p>
                  <p><strong className="text-slate-800">Compatibility:</strong> 1-to-1 Microsoft Word (.docx) & Open Document (.osdoc)</p>
                  <p><strong className="text-slate-800">Processing Architecture:</strong> Zero-latency local typing with background multi-threaded Rust pagination engine</p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </OverlayPortal>
  );
};
