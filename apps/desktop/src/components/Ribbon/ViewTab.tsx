import React from 'react';
import {
  BookOpen,
  FileText,
  Globe,
  ZoomIn,
  Maximize,
  Check,
} from 'lucide-react';
import { ViewMode } from '../../types';

interface ViewTabProps {
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  showRuler: boolean;
  onToggleRuler: () => void;
  zoom: number;
  onChangeZoom: (zoom: number) => void;
}

export const ViewTab: React.FC<ViewTabProps> = ({
  viewMode,
  onChangeViewMode,
  showRuler,
  onToggleRuler,
  zoom,
  onChangeZoom,
}) => {
  return (
    <div className="ribbon-panel flex items-stretch h-[96px] bg-[#fbfbfb] border-b border-[#e5e5e5] px-2 select-none overflow-x-auto text-[11px] text-[#242424]">
      {/* 1. VIEWS GROUP */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
        <div className="flex items-center space-x-2 flex-1">
          <button
            onClick={() => onChangeViewMode('read')}
            title="Read Mode"
            className={`flex flex-col items-center justify-center p-1.5 rounded h-[64px] w-[56px] transition-colors ${
              viewMode === 'read' ? 'bg-[#c7e0f4] border border-[#a2c8e8]' : 'hover:bg-[#edebe9]'
            }`}
          >
            <BookOpen className="w-5 h-5 text-[#185abd]" />
            <span className="text-[10px] mt-1">Read Mode</span>
          </button>

          <button
            onClick={() => onChangeViewMode('print')}
            title="Print Layout"
            className={`flex flex-col items-center justify-center p-1.5 rounded h-[64px] w-[56px] transition-colors ${
              viewMode === 'print' ? 'bg-[#c7e0f4] border border-[#a2c8e8]' : 'hover:bg-[#edebe9]'
            }`}
          >
            <FileText className="w-5 h-5 text-[#185abd]" />
            <span className="text-[10px] mt-1 text-center">Print Layout</span>
          </button>

          <button
            onClick={() => onChangeViewMode('web')}
            title="Web Layout"
            className={`flex flex-col items-center justify-center p-1.5 rounded h-[64px] w-[56px] transition-colors ${
              viewMode === 'web' ? 'bg-[#c7e0f4] border border-[#a2c8e8]' : 'hover:bg-[#edebe9]'
            }`}
          >
            <Globe className="w-5 h-5 text-[#185abd]" />
            <span className="text-[10px] mt-1">Web Layout</span>
          </button>
        </div>

        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Views</span>
        </div>
      </div>

      {/* 2. SHOW GROUP */}
      <div className="flex flex-col justify-between items-start px-3 py-1 border-r border-[#e5e5e5]">
        <div className="flex flex-col space-y-1.5 flex-1 justify-center">
          <label className="flex items-center space-x-2 cursor-pointer hover:text-black">
            <input
              type="checkbox"
              checked={showRuler}
              onChange={onToggleRuler}
              className="rounded text-[#185abd] focus:ring-0 cursor-pointer"
            />
            <span className="text-xs">Ruler</span>
          </label>

          <label className="flex items-center space-x-2 cursor-pointer hover:text-black">
            <input
              type="checkbox"
              className="rounded text-[#185abd] focus:ring-0 cursor-pointer"
            />
            <span className="text-xs">Gridlines</span>
          </label>

          <label className="flex items-center space-x-2 cursor-pointer hover:text-black">
            <input
              type="checkbox"
              className="rounded text-[#185abd] focus:ring-0 cursor-pointer"
            />
            <span className="text-xs">Navigation Pane</span>
          </label>
        </div>

        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Show</span>
        </div>
      </div>

      {/* 3. ZOOM GROUP */}
      <div className="flex flex-col justify-between items-center px-2 py-1">
        <div className="flex items-center space-x-2 flex-1">
          <button
            onClick={() => onChangeZoom(100)}
            title="Zoom 100%"
            className="flex flex-col items-center justify-center p-1.5 hover:bg-[#edebe9] rounded h-[64px] w-[54px]"
          >
            <span className="text-base font-bold text-[#185abd]">100%</span>
            <span className="text-[10px] mt-1">100%</span>
          </button>

          <button
            onClick={() => onChangeZoom(125)}
            title="Page Width"
            className="flex flex-col items-center justify-center p-1.5 hover:bg-[#edebe9] rounded h-[64px] w-[56px]"
          >
            <Maximize className="w-5 h-5 text-slate-700" />
            <span className="text-[10px] mt-1 text-center">Page Width</span>
          </button>

          <button
            onClick={() => onChangeZoom(Math.min(200, zoom + 10))}
            title="Zoom In"
            className="flex flex-col items-center justify-center p-1.5 hover:bg-[#edebe9] rounded h-[64px] w-[50px]"
          >
            <ZoomIn className="w-5 h-5 text-slate-700" />
            <span className="text-[10px] mt-1">Zoom In</span>
          </button>
        </div>

        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Zoom</span>
        </div>
      </div>
    </div>
  );
};
