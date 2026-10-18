import React from 'react';
import {
  Save,
  Undo2,
  Redo2,
  Search,
  Minus,
  Square,
  X,
  FileText,
} from 'lucide-react';

interface TitleBarProps {
  title: string;
  isSaved: boolean;
  hasFilePath: boolean;
  onSave: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onSearchFocus?: () => void;
  onClose?: () => void;
}

export const TitleBar: React.FC<TitleBarProps> = ({
  title,
  isSaved,
  hasFilePath,
  onSave,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onSearchFocus,
  onClose,
}) => {
  const handleMinimize = async () => {
    try {
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      await getCurrentWindow().minimize();
    } catch (e) {
      console.warn('Window minimize not available:', e);
    }
  };

  const handleMaximize = async () => {
    try {
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      await getCurrentWindow().toggleMaximize();
    } catch (e) {
      console.warn('Window maximize not available:', e);
    }
  };

  const handleClose = async () => {
    if (onClose) {
      onClose();
      return;
    }
    try {
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      await getCurrentWindow().close();
    } catch (e) {
      console.warn('Window close not available:', e);
    }
  };

  return (
    <header
      data-tauri-drag-region
      onDoubleClick={handleMaximize}
      className="app-titlebar h-9 bg-[#185abd] text-white flex items-center justify-between select-none px-2 text-xs relative z-30 cursor-default whitespace-nowrap overflow-hidden"
    >
      {/* Left: Quick Access Toolbar */}
      <div className="flex items-center space-x-1 shrink-0" data-tauri-drag-region="false">
        <div
          data-tauri-drag-region
          className="flex items-center px-2 py-1 font-semibold text-white/95 mr-1 text-[13px] tracking-wide cursor-default"
        >
          <FileText className="w-4 h-4 mr-1.5 text-blue-200" />
          <span>Word</span>
        </div>

        <div className="h-4 w-[1px] bg-white/20 mx-1" />

        {/* Save button */}
        <button
          onClick={onSave}
          title="Save (Ctrl+S)"
          className="p-1 hover:bg-white/20 rounded transition-colors text-white"
        >
          <Save className="w-3.5 h-3.5" />
        </button>

        {/* Undo button */}
        <button
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          className={`p-1 rounded transition-colors ${
            canUndo ? 'hover:bg-white/20 text-white' : 'opacity-40 cursor-not-allowed text-white/60'
          }`}
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>

        {/* Redo button */}
        <button
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Y)"
          className={`p-1 rounded transition-colors ${
            canRedo ? 'hover:bg-white/20 text-white' : 'opacity-40 cursor-not-allowed text-white/60'
          }`}
        >
          <Redo2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Center: Search / Tell me & Document Title */}
      <div
        data-tauri-drag-region
        className="flex items-center space-x-3 max-w-3xl min-w-0 justify-center flex-1 h-full cursor-default mx-2 overflow-hidden"
      >
        <div
          data-tauri-drag-region
          className="flex items-center space-x-1.5 text-[13px] font-normal cursor-default px-2 py-0.5 rounded min-w-0 whitespace-nowrap overflow-hidden shrink"
        >
          <span
            className="font-semibold truncate max-w-[180px] sm:max-w-[260px] md:max-w-[380px] lg:max-w-[480px] inline-block whitespace-nowrap overflow-hidden text-ellipsis"
            title={title}
          >
            {title}
          </span>
          <span className="text-white/70 whitespace-nowrap shrink-0">- LxOffice Word</span>
          <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded text-white/90 ml-1 whitespace-nowrap shrink-0 inline-flex items-center font-medium">
            {isSaved ? (hasFilePath ? 'Saved to this PC' : 'Not saved') : 'Unsaved changes'}
          </span>
        </div>

        {/* Search / Tell Me Bar */}
        <div className="relative hidden lg:flex items-center shrink-0" data-tauri-drag-region="false">
          <Search className="w-3.5 h-3.5 absolute left-2.5 text-slate-500 pointer-events-none" />
          <input
            type="text"
            placeholder="Search (Alt+Q)"
            onFocus={onSearchFocus}
            className="w-48 xl:w-56 h-6 pl-8 pr-3 text-xs bg-white text-slate-800 rounded-md placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-300 shadow-sm"
          />
        </div>
      </div>

      {/* Right: Window Controls */}
      <div className="flex items-center -mr-2 h-full shrink-0" data-tauri-drag-region="false">
        <button
          onClick={handleMinimize}
          title="Minimize"
          className="h-full px-3 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={handleMaximize}
          title="Maximize"
          className="h-full px-3 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
        >
          <Square className="w-3 h-3" />
        </button>
        <button
          onClick={handleClose}
          title="Close"
          className="h-full px-3 hover:bg-red-600 flex items-center justify-center transition-colors text-white"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
