import React from 'react';
import {
  Maximize2,
  Minimize2,
  Columns,
  RotateCw,
  Sliders,
  FileSpreadsheet,
  CornerDownRight,
} from 'lucide-react';
import { PageSetup } from '../../types';

interface LayoutTabProps {
  pageSetup: PageSetup;
  onUpdatePageSetup: (updates: Partial<PageSetup>) => void;
}

export const LayoutTab: React.FC<LayoutTabProps> = ({
  pageSetup,
  onUpdatePageSetup,
}) => {
  return (
    <div className="flex items-stretch h-[96px] bg-[#fbfbfb] border-b border-[#e5e5e5] px-2 select-none overflow-x-auto text-[11px] text-[#242424]">
      {/* 1. PAGE SETUP GROUP */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
        <div className="flex items-center space-x-2 flex-1">
          {/* Margins */}
          <div className="flex flex-col items-center">
            <button
              onClick={() => {
                const isNormal = pageSetup.margins.top === 96;
                onUpdatePageSetup({
                  margins: isNormal
                    ? { top: 48, bottom: 48, left: 48, right: 48 } // Narrow
                    : { top: 96, bottom: 96, left: 96, right: 96 }, // Normal
                });
              }}
              title="Margins (Normal / Narrow)"
              className="flex flex-col items-center justify-center p-1.5 hover:bg-[#edebe9] rounded h-[64px] w-[56px]"
            >
              <div className="p-1 bg-slate-100 border border-slate-300 rounded">
                <Maximize2 className="w-5 h-5 text-slate-700" />
              </div>
              <span className="text-[10px] mt-1 text-center">
                {pageSetup.margins.top === 96 ? 'Normal' : 'Narrow'}
              </span>
            </button>
          </div>

          {/* Orientation */}
          <div className="flex flex-col items-center">
            <button
              onClick={() => {
                onUpdatePageSetup({
                  orientation: pageSetup.orientation === 'portrait' ? 'landscape' : 'portrait',
                });
              }}
              title="Orientation (Portrait / Landscape)"
              className="flex flex-col items-center justify-center p-1.5 hover:bg-[#edebe9] rounded h-[64px] w-[62px]"
            >
              <div className="p-1 bg-slate-100 border border-slate-300 rounded">
                <RotateCw className="w-5 h-5 text-slate-700" />
              </div>
              <span className="text-[10px] mt-1 capitalize text-center">
                {pageSetup.orientation}
              </span>
            </button>
          </div>

          {/* Paper Size */}
          <div className="flex flex-col items-center">
            <button
              onClick={() => {
                onUpdatePageSetup({
                  paperSize: pageSetup.paperSize === 'a4' ? 'letter' : 'a4',
                });
              }}
              title="Paper Size (A4 / Letter)"
              className="flex flex-col items-center justify-center p-1.5 hover:bg-[#edebe9] rounded h-[64px] w-[56px]"
            >
              <div className="p-1 bg-slate-100 border border-slate-300 rounded">
                <FileSpreadsheet className="w-5 h-5 text-slate-700" />
              </div>
              <span className="text-[10px] mt-1 uppercase text-center">
                {pageSetup.paperSize}
              </span>
            </button>
          </div>

          {/* Columns */}
          <div className="flex flex-col items-center">
            <button
              title="Columns (One / Two)"
              className="flex flex-col items-center justify-center p-1.5 hover:bg-[#edebe9] rounded h-[64px] w-[56px]"
            >
              <div className="p-1 bg-slate-100 border border-slate-300 rounded">
                <Columns className="w-5 h-5 text-slate-700" />
              </div>
              <span className="text-[10px] mt-1">Columns</span>
            </button>
          </div>
        </div>

        <div className="w-full flex items-center justify-between text-[10px] text-[#707070] pt-0.5">
          <span className="mx-auto">Page Setup</span>
          <CornerDownRight className="w-2.5 h-2.5 cursor-pointer hover:text-black" />
        </div>
      </div>

      {/* 2. PARAGRAPH INDENT & SPACING */}
      <div className="flex flex-col justify-between items-center px-3 py-1">
        <div className="flex items-center space-x-6 flex-1 py-1">
          {/* Indent Controls */}
          <div className="space-y-1">
            <div className="font-semibold text-slate-600 text-[10px]">Indent</div>
            <div className="flex items-center space-x-2 text-[11px]">
              <span className="w-8 text-slate-500">Left:</span>
              <input
                type="text"
                defaultValue="0 cm"
                className="w-14 h-5 px-1 bg-white border border-slate-300 rounded text-center"
              />
            </div>
            <div className="flex items-center space-x-2 text-[11px]">
              <span className="w-8 text-slate-500">Right:</span>
              <input
                type="text"
                defaultValue="0 cm"
                className="w-14 h-5 px-1 bg-white border border-slate-300 rounded text-center"
              />
            </div>
          </div>

          {/* Spacing Controls */}
          <div className="space-y-1">
            <div className="font-semibold text-slate-600 text-[10px]">Spacing</div>
            <div className="flex items-center space-x-2 text-[11px]">
              <span className="w-10 text-slate-500">Before:</span>
              <input
                type="text"
                defaultValue="0 pt"
                className="w-14 h-5 px-1 bg-white border border-slate-300 rounded text-center"
              />
            </div>
            <div className="flex items-center space-x-2 text-[11px]">
              <span className="w-10 text-slate-500">After:</span>
              <input
                type="text"
                defaultValue="8 pt"
                className="w-14 h-5 px-1 bg-white border border-slate-300 rounded text-center"
              />
            </div>
          </div>
        </div>

        <div className="w-full flex items-center justify-between text-[10px] text-[#707070] pt-0.5">
          <span className="mx-auto">Paragraph</span>
          <CornerDownRight className="w-2.5 h-2.5 cursor-pointer hover:text-black" />
        </div>
      </div>
    </div>
  );
};
