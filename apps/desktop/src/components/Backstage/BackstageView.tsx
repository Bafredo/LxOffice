import React, { useState } from 'react';
import {
  ArrowLeft,
  FilePlus,
  FolderOpen,
  Info,
  Save,
  Printer,
  Share2,
  Download,
  Settings,
  FileText,
  FileSpreadsheet,
} from 'lucide-react';
import { DocumentMetadata } from '../../types';
import { OverlayPortal, overlayLayers } from '../Overlay/Overlay';
import { DocumentTemplate } from '../../templates';
import { AppSettings, defaultAppSettings } from '../../settings';

export type { AppSettings };
export { defaultAppSettings };

interface BackstageViewProps {
  isOpen: boolean;
  onClose: () => void;
  metadata: DocumentMetadata;
  settings: AppSettings;
  onUpdateSettings: (settings: Partial<AppSettings>) => void;
  onNewDocument: (template?: DocumentTemplate) => boolean;
  onOpenDocument: () => void;
  onSaveDocument: () => void;
  onSaveAsDocument: () => void;
  onPrintDocument: () => void;
  onExportPdf: () => void;
  onBrowseFileCommands: () => void;
}

export const BackstageView: React.FC<BackstageViewProps> = ({
  isOpen,
  onClose,
  metadata,
  settings,
  onUpdateSettings,
  onNewDocument,
  onOpenDocument,
  onSaveDocument,
  onSaveAsDocument,
  onPrintDocument,
  onExportPdf,
  onBrowseFileCommands,
}) => {
  const [activeBackstageTab, setActiveBackstageTab] = useState<'home' | 'new' | 'open' | 'info' | 'saveas' | 'options'>('home');

  if (!isOpen) return null;

  return (
    <OverlayPortal><div style={{ zIndex: overlayLayers.pane }} className="fixed inset-0 flex bg-[#f3f2f1] text-[#242424] font-fluent select-none">
      {/* Left Rail (Office Word Blue) */}
      <aside className="w-56 bg-[#104a9b] text-white flex flex-col justify-between py-4 shadow-xl">
        <div className="flex flex-col">
          {/* Back button */}
          <button
            onClick={onClose}
            className="flex items-center space-x-3 px-6 py-3 hover:bg-white/10 text-white font-medium mb-4 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
              <ArrowLeft className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm">Back</span>
          </button>

          {/* Navigation Items */}
          <nav className="flex flex-col space-y-0.5 text-sm">
            <button
              onClick={() => setActiveBackstageTab('home')}
              className={`flex items-center space-x-3 px-6 py-2.5 text-left transition-colors ${
                activeBackstageTab === 'home' ? 'bg-[#185abd] font-semibold border-l-4 border-white' : 'hover:bg-white/10'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Home</span>
            </button>

            <button
              onClick={() => setActiveBackstageTab('new')}
              className={`flex items-center space-x-3 px-6 py-2.5 text-left transition-colors ${
                activeBackstageTab === 'new' ? 'bg-[#185abd] font-semibold border-l-4 border-white' : 'hover:bg-white/10'
              }`}
            >
              <FilePlus className="w-4 h-4" />
              <span>New</span>
            </button>

            <button
              onClick={() => {
                setActiveBackstageTab('open');
                onOpenDocument();
              }}
              className={`flex items-center space-x-3 px-6 py-2.5 text-left transition-colors ${
                activeBackstageTab === 'open' ? 'bg-[#185abd] font-semibold border-l-4 border-white' : 'hover:bg-white/10'
              }`}
            >
              <FolderOpen className="w-4 h-4" />
              <span>Open</span>
            </button>

            <button
              onClick={() => setActiveBackstageTab('info')}
              className={`flex items-center space-x-3 px-6 py-2.5 text-left transition-colors ${
                activeBackstageTab === 'info' ? 'bg-[#185abd] font-semibold border-l-4 border-white' : 'hover:bg-white/10'
              }`}
            >
              <Info className="w-4 h-4" />
              <span>Info</span>
            </button>

            <div className="h-[1px] bg-white/20 my-2 mx-4" />

            <button
              onClick={() => {
                onSaveDocument();
                onClose();
              }}
              className="flex items-center space-x-3 px-6 py-2.5 text-left hover:bg-white/10 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save</span>
            </button>

            <button
              onClick={() => {
                onSaveAsDocument();
              }}
              className="flex items-center space-x-3 px-6 py-2.5 text-left hover:bg-white/10 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save As</span>
            </button>

            <button
              onClick={() => {
                onPrintDocument();
              }}
              className="flex items-center space-x-3 px-6 py-2.5 text-left hover:bg-white/10 transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>

            <button
              onClick={() => {
                onExportPdf();
              }}
              className="flex items-center space-x-3 px-6 py-2.5 text-left hover:bg-white/10 transition-colors"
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
            onClick={() => setActiveBackstageTab('options')}
            className={`flex items-center space-x-3 px-3 py-2 text-left rounded transition-colors text-xs ${
              activeBackstageTab === 'options' ? 'bg-[#185abd] text-white font-semibold' : 'hover:bg-white/10 text-white/80'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Options & About</span>
          </button>
          <button onClick={onBrowseFileCommands} className="flex items-center space-x-3 px-3 py-2 text-left hover:bg-white/10 rounded transition-colors text-xs text-white/80">
            <FileText className="w-3.5 h-3.5" />
            <span>All file commands & formats</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-12 bg-white">
        {/* Home / New View */}
        {(activeBackstageTab === 'home' || activeBackstageTab === 'new') && (
          <div className="max-w-5xl">
            <h1 className="text-2xl font-light text-slate-800 mb-6">Good afternoon</h1>

            {/* Template Gallery */}
            <div className="mb-10">
              <h2 className="text-base font-semibold text-slate-700 mb-4">New</h2>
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

                {/* Templates */}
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
                      <div className="w-4/6 h-1.5 bg-slate-200 rounded" />
                    </div>
                  </div>
                  <span className="text-xs font-medium text-slate-800 mt-2">Business Report</span>
                </div>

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

            {/* Current Document */}
            <div>
              <h2 className="text-base font-semibold text-slate-700 mb-4">Current document</h2>
              <div className="divide-y divide-slate-100 border-t border-slate-200">
                <div
                  onClick={onClose}
                  className="flex items-center justify-between py-3 px-2 hover:bg-slate-50 rounded cursor-pointer group"
                >
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-[#185abd]" />
                    <div>
                      <div className="text-sm font-medium text-slate-800 group-hover:text-[#185abd]">
                        {metadata.title}
                      </div>
                      <div className="text-xs text-slate-400">
                        {metadata.filePath || 'Not saved'}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400">{metadata.lastModified.toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Info View */}
        {activeBackstageTab === 'info' && (
          <div className="max-w-5xl flex gap-12">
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
                  <dt className="text-slate-500">Total Editing Time</dt>
                  <dd className="font-medium text-slate-800">—</dd>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <dt className="text-slate-500">Last Modified</dt>
                  <dd className="font-medium text-slate-800">{metadata.lastModified.toLocaleDateString()}</dd>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <dt className="text-slate-500">Format</dt>
                  <dd className="font-medium text-slate-800">LxOffice Document (.osdoc)</dd>
                </div>
              </dl>
            </div>
          </div>
        )}

        {/* Options & About View */}
        {activeBackstageTab === 'options' && (
          <div className="max-w-4xl space-y-8">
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
    </div></OverlayPortal>
  );
};
