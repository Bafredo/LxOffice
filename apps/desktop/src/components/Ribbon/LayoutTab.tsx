import React, { useRef, useState } from 'react';
import {
  Maximize2,
  Columns,
  RotateCw,
  FileSpreadsheet,
  CornerDownRight,
} from 'lucide-react';
import { PageSetup } from '../../types';
import { AnchoredPopover } from '../Overlay/Overlay';

const marginPresets: { label: string; detail: string; margins: PageSetup['margins'] }[] = [
  { label: 'Normal', detail: '1 inch on all sides', margins: { top: 96, bottom: 96, left: 96, right: 96 } },
  { label: 'Narrow', detail: '0.5 inch on all sides', margins: { top: 48, bottom: 48, left: 48, right: 48 } },
  { label: 'Moderate', detail: '1 inch top and bottom, 0.75 inch left and right', margins: { top: 96, bottom: 96, left: 72, right: 72 } },
  { label: 'Wide', detail: '1 inch top and bottom, 2 inches left and right', margins: { top: 96, bottom: 96, left: 192, right: 192 } },
];

interface LayoutTabProps {
  pageSetup: PageSetup;
  onUpdatePageSetup: (updates: Partial<PageSetup>) => void;
}

export const LayoutTab: React.FC<LayoutTabProps> = ({
  pageSetup,
  onUpdatePageSetup,
}) => {
  const [menu, setMenu] = useState<'margins' | 'size' | null>(null);
  const marginTrigger = useRef<HTMLButtonElement>(null);
  const sizeTrigger = useRef<HTMLButtonElement>(null);
  const marginLabel = marginPresets.find((preset) => Object.keys(preset.margins).every((side) => preset.margins[side as keyof PageSetup['margins']] === pageSetup.margins[side as keyof PageSetup['margins']]))?.label || 'Custom';
  return (
    <div className="ribbon-panel flex items-stretch h-[96px] bg-[#fbfbfb] border-b border-[#e5e5e5] px-2 select-none overflow-x-auto text-[11px] text-[#242424]">
      {/* 1. PAGE SETUP GROUP */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
        <div className="flex items-center space-x-2 flex-1">
          {/* Margins */}
          <div className="flex flex-col items-center">
            <button
              ref={marginTrigger}
              onClick={() => setMenu(menu === 'margins' ? null : 'margins')}
              title="Margins"
              className="flex flex-col items-center justify-center p-1.5 hover:bg-[#edebe9] rounded h-[64px] w-[56px]"
            >
              <div className="p-1 bg-slate-100 border border-slate-300 rounded">
                <Maximize2 className="w-5 h-5 text-slate-700" />
              </div>
              <span className="text-[10px] mt-1 text-center">
                {marginLabel}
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
              ref={sizeTrigger}
              onClick={() => setMenu(menu === 'size' ? null : 'size')}
              title="Paper Size"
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
              title="Columns — planned"
              disabled
              className="flex flex-col items-center justify-center p-1.5 rounded h-[64px] w-[56px] opacity-45 cursor-not-allowed"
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

      <AnchoredPopover anchor={menu === 'margins' ? marginTrigger.current : sizeTrigger.current} open={menu !== null} onClose={() => setMenu(null)} className="w-64 p-2">
        <div className="text-xs font-semibold px-2 py-1 border-b border-slate-200 mb-1">{menu === 'margins' ? 'Margins' : 'Paper Size'}</div>
        {menu === 'margins' ? marginPresets.map((preset) => <button key={preset.label} onClick={() => { onUpdatePageSetup({ margins: preset.margins }); setMenu(null); }} className="block w-full text-left px-2 py-1.5 hover:bg-[#eaf2fc] rounded"><span className="block text-xs font-medium">{preset.label}</span><span className="block text-[10px] text-slate-500">{preset.detail}</span></button>) : ([['a4', 'A4', '210 × 297 mm'], ['letter', 'Letter', '8.5 × 11 in'], ['legal', 'Legal', '8.5 × 14 in']] as const).map(([size, label, detail]) => <button key={size} onClick={() => { onUpdatePageSetup({ paperSize: size }); setMenu(null); }} className="block w-full text-left px-2 py-1.5 hover:bg-[#eaf2fc] rounded"><span className="block text-xs font-medium">{label}</span><span className="block text-[10px] text-slate-500">{detail}</span></button>)}
      </AnchoredPopover>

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
                disabled title="Paragraph indent controls are planned"
                className="w-14 h-5 px-1 bg-slate-100 border border-slate-300 rounded text-center cursor-not-allowed"
              />
            </div>
            <div className="flex items-center space-x-2 text-[11px]">
              <span className="w-8 text-slate-500">Right:</span>
              <input
                type="text"
                defaultValue="0 cm"
                disabled title="Paragraph indent controls are planned"
                className="w-14 h-5 px-1 bg-slate-100 border border-slate-300 rounded text-center cursor-not-allowed"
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
                disabled title="Paragraph spacing controls are planned"
                className="w-14 h-5 px-1 bg-slate-100 border border-slate-300 rounded text-center cursor-not-allowed"
              />
            </div>
            <div className="flex items-center space-x-2 text-[11px]">
              <span className="w-10 text-slate-500">After:</span>
              <input
                type="text"
                defaultValue="8 pt"
                disabled title="Paragraph spacing controls are planned"
                className="w-14 h-5 px-1 bg-slate-100 border border-slate-300 rounded text-center cursor-not-allowed"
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
