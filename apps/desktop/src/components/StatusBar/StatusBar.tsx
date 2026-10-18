import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  FileText,
  Globe,
  Minus,
  Plus,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import { ViewMode } from '../../types';
import { OverlayPortal, overlayLayers } from '../Overlay/Overlay';

interface StatusBarProps {
  pageCount: number;
  currentPage: number;
  wordCount: number;
  characterCount: number;
  characterCountNoSpaces: number;
  paragraphCount: number;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  zoom: number;
  onChangeZoom: (zoom: number) => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  pageCount,
  currentPage,
  wordCount,
  characterCount,
  characterCountNoSpaces,
  paragraphCount,
  viewMode,
  onChangeViewMode,
  zoom,
  onChangeZoom,
}) => {
  const [showStatsModal, setShowStatsModal] = useState(false);

  useEffect(() => {
    if (!showStatsModal) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowStatsModal(false);
    };
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [showStatsModal]);

  return (
    <footer className="app-statusbar h-6 bg-[#f3f2f1] border-t border-[#d1d1d1] flex items-center justify-between px-3 select-none text-[11px] text-[#424242] z-20">
      {/* Left side: Page, Word Count, Language */}
      <div className="flex items-center space-x-1 h-full">
        {/* Page indicator */}
        <button
          className="h-full px-2 hover:bg-[#edebe9] rounded flex items-center transition-colors text-slate-700"
          title="Click to navigate pages"
        >
          Page {currentPage} of {pageCount}
        </button>

        {/* Word count */}
        <button
          onClick={() => setShowStatsModal(true)}
          className="h-full px-2 hover:bg-[#edebe9] rounded flex items-center transition-colors text-slate-700"
          title="Click to view Word Count statistics"
        >
          {wordCount} words
        </button>

        <div className="h-3 w-[1px] bg-slate-300 mx-1" />

        {/* Language & Proofing */}
        <button
          className="h-full px-2 hover:bg-[#edebe9] rounded flex items-center space-x-1 transition-colors text-slate-700"
          title="Proofing language: English (United States)"
        >
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          <span>English (United States)</span>
        </button>
      </div>

      {/* Right side: View toggles & Zoom slider */}
      <div className="flex items-center space-x-1 h-full">
        {/* View mode shortcuts */}
        <div className="flex items-center space-x-0.5 mr-2">
          <button
            onClick={() => onChangeViewMode('read')}
            title="Read Mode"
            className={`p-1 rounded ${
              viewMode === 'read' ? 'bg-[#c7e0f4] text-[#185abd]' : 'hover:bg-[#edebe9] text-slate-600'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onChangeViewMode('print')}
            title="Print Layout"
            className={`p-1 rounded ${
              viewMode === 'print' ? 'bg-[#c7e0f4] text-[#185abd]' : 'hover:bg-[#edebe9] text-slate-600'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onChangeViewMode('web')}
            title="Web Layout"
            className={`p-1 rounded ${
              viewMode === 'web' ? 'bg-[#c7e0f4] text-[#185abd]' : 'hover:bg-[#edebe9] text-slate-600'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="h-3 w-[1px] bg-slate-300 mx-1" />

        {/* Zoom Slider */}
        <div className="flex items-center space-x-1.5 ml-1">
          <button
            onClick={() => onChangeZoom(Math.max(50, zoom - 10))}
            title="Zoom Out"
            className="p-0.5 hover:bg-[#edebe9] rounded text-slate-600"
          >
            <Minus className="w-3 h-3" />
          </button>

          <input
            type="range"
            min="50"
            max="200"
            step="5"
            value={zoom}
            onChange={(e) => onChangeZoom(parseInt(e.target.value, 10))}
            className="w-20 h-1 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-[#185abd]"
          />

          <button
            onClick={() => onChangeZoom(Math.min(200, zoom + 10))}
            title="Zoom In"
            className="p-0.5 hover:bg-[#edebe9] rounded text-slate-600"
          >
            <Plus className="w-3 h-3" />
          </button>

          {/* Clickable Zoom Percentage */}
          <button
            onClick={() => onChangeZoom(100)}
            title="Click to reset zoom to 100%"
            className="w-10 text-right font-medium text-slate-700 hover:text-[#185abd]"
          >
            {zoom}%
          </button>
        </div>
      </div>

      {/* Word Count Statistics Modal Dialog */}
      {showStatsModal && (
        <OverlayPortal><div style={{ zIndex: overlayLayers.dialog }} className="fixed inset-0 bg-black/40 flex items-center justify-center" role="dialog" aria-modal="true" aria-label="Word Count">
          <div className="bg-white rounded-md shadow-2xl border border-slate-300 w-80 p-5 text-xs text-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 pb-2 border-b border-slate-200 mb-4">
              Word Count
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-600">Pages:</span>
                <span className="font-semibold">{pageCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Words:</span>
                <span className="font-semibold">{wordCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Characters (no spaces):</span>
                <span className="font-semibold">{characterCountNoSpaces}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Characters (with spaces):</span>
                <span className="font-semibold">{characterCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Paragraphs:</span>
                <span className="font-semibold">{paragraphCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Lines:</span>
                <span className="font-semibold">—</span>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowStatsModal(false)}
                className="px-4 py-1.5 bg-[#185abd] text-white rounded hover:bg-[#104a9b] font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div></OverlayPortal>
      )}
    </footer>
  );
};
