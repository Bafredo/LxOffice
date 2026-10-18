import React, { useState, useRef } from 'react';
import {
  FileText,
  Hash,
  X,
  AlignLeft,
  AlignCenter,
  AlignRight,
  ChevronDown,
  Layers,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { PageSetup, HeaderFooterConfig } from '../../types';
import { AnchoredPopover } from '../Overlay/Overlay';

interface HeaderFooterTabProps {
  pageSetup: PageSetup;
  documentTitle: string;
  onUpdatePageSetup: (updates: Partial<PageSetup>) => void;
  onCloseHeaderFooter: () => void;
}

export const HeaderFooterTab: React.FC<HeaderFooterTabProps> = ({
  pageSetup,
  documentTitle,
  onUpdatePageSetup,
  onCloseHeaderFooter,
}) => {
  const hf = pageSetup.headerFooter || {};
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const [footerMenuOpen, setFooterMenuOpen] = useState(false);
  const [pageNumberMenuOpen, setPageNumberMenuOpen] = useState(false);

  const headerBtnRef = useRef<HTMLButtonElement>(null);
  const footerBtnRef = useRef<HTMLButtonElement>(null);
  const pageNumberBtnRef = useRef<HTMLButtonElement>(null);

  const updateHf = (updates: Partial<HeaderFooterConfig>) => {
    onUpdatePageSetup({
      headerFooter: {
        ...hf,
        ...updates,
      },
    });
  };

  const headerPresets = [
    { label: 'Blank', left: '', center: '', right: '' },
    { label: 'Document Title (Left)', left: documentTitle || 'Document Title', center: '', right: '' },
    { label: 'Document Title (Center)', left: '', center: documentTitle || 'Document Title', right: '' },
    { label: 'Document & Date', left: documentTitle || 'Document Title', center: '', right: new Date().toLocaleDateString() },
    { label: 'Confidential', left: 'CONFIDENTIAL', center: documentTitle || 'Document Title', right: '' },
  ];

  const footerPresets = [
    { label: 'Blank', left: '', center: '', right: '' },
    { label: 'Page Number (Right)', left: '', center: '', right: 'Page {page}' },
    { label: 'Page Number (Center)', left: '', center: 'Page {page} of {pages}', right: '' },
    { label: 'Title & Page Number', left: documentTitle || 'Document Title', center: '', right: 'Page {page}' },
    { label: 'Confidential Notice', left: 'Strictly Confidential — All Rights Reserved', center: '', right: 'Page {page}' },
  ];

  return (
    <div className="ribbon-panel flex items-stretch h-[96px] bg-[#fbfbfb] border-b border-[#e5e5e5] px-2 select-none overflow-x-auto text-[11px] text-[#242424]">
      {/* 1. HEADER & FOOTER PRESETS GROUP */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
        <div className="flex items-center space-x-2 flex-1">
          {/* Header Button */}
          <div className="flex flex-col items-center">
            <button
              ref={headerBtnRef}
              onClick={() => setHeaderMenuOpen(!headerMenuOpen)}
              title="Choose Header Preset"
              className="flex flex-col items-center justify-center p-1.5 hover:bg-[#edebe9] rounded h-[64px] w-[56px] transition-colors"
            >
              <div className="p-1 bg-slate-100 border border-slate-300 rounded text-[#185abd]">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-[10px] mt-1 text-center flex items-center">
                Header <ChevronDown className="w-2.5 h-2.5 ml-0.5 opacity-60" />
              </span>
            </button>
            <AnchoredPopover
              anchor={headerBtnRef.current}
              open={headerMenuOpen}
              onClose={() => setHeaderMenuOpen(false)}
              className="w-52 py-1 bg-white border border-slate-300 rounded shadow-lg text-xs"
            >
              <div className="px-3 py-1 font-semibold text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-100">
                Header Presets
              </div>
              {headerPresets.map((p) => (
                <button
                  key={p.label}
                  onClick={() => {
                    updateHf({ headerLeft: p.left, headerCenter: p.center, headerRight: p.right });
                    setHeaderMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-blue-50 text-slate-700 hover:text-[#185abd] transition-colors"
                >
                  {p.label}
                </button>
              ))}
              <div className="border-t border-slate-100 my-1" />
              <button
                onClick={() => {
                  updateHf({ headerLeft: '', headerCenter: '', headerRight: '' });
                  setHeaderMenuOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-red-50 text-red-600 transition-colors"
              >
                Remove Header
              </button>
            </AnchoredPopover>
          </div>

          {/* Footer Button */}
          <div className="flex flex-col items-center">
            <button
              ref={footerBtnRef}
              onClick={() => setFooterMenuOpen(!footerMenuOpen)}
              title="Choose Footer Preset"
              className="flex flex-col items-center justify-center p-1.5 hover:bg-[#edebe9] rounded h-[64px] w-[56px] transition-colors"
            >
              <div className="p-1 bg-slate-100 border border-slate-300 rounded text-slate-700">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-[10px] mt-1 text-center flex items-center">
                Footer <ChevronDown className="w-2.5 h-2.5 ml-0.5 opacity-60" />
              </span>
            </button>
            <AnchoredPopover
              anchor={footerBtnRef.current}
              open={footerMenuOpen}
              onClose={() => setFooterMenuOpen(false)}
              className="w-52 py-1 bg-white border border-slate-300 rounded shadow-lg text-xs"
            >
              <div className="px-3 py-1 font-semibold text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-100">
                Footer Presets
              </div>
              {footerPresets.map((p) => (
                <button
                  key={p.label}
                  onClick={() => {
                    updateHf({ footerLeft: p.left, footerCenter: p.center, footerRight: p.right });
                    setFooterMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-blue-50 text-slate-700 hover:text-[#185abd] transition-colors"
                >
                  {p.label}
                </button>
              ))}
              <div className="border-t border-slate-100 my-1" />
              <button
                onClick={() => {
                  updateHf({ footerLeft: '', footerCenter: '', footerRight: '' });
                  setFooterMenuOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-red-50 text-red-600 transition-colors"
              >
                Remove Footer
              </button>
            </AnchoredPopover>
          </div>

          {/* Page Number Button */}
          <div className="flex flex-col items-center">
            <button
              ref={pageNumberBtnRef}
              onClick={() => setPageNumberMenuOpen(!pageNumberMenuOpen)}
              title="Insert or format page numbers"
              className="flex flex-col items-center justify-center p-1.5 hover:bg-[#edebe9] rounded h-[64px] w-[64px] transition-colors"
            >
              <div className="p-1 bg-slate-100 border border-slate-300 rounded text-slate-700">
                <Hash className="w-5 h-5 text-emerald-600" />
              </div>
              <span className="text-[10px] mt-1 text-center flex items-center whitespace-nowrap">
                Page # <ChevronDown className="w-2.5 h-2.5 ml-0.5 opacity-60" />
              </span>
            </button>
            <AnchoredPopover
              anchor={pageNumberBtnRef.current}
              open={pageNumberMenuOpen}
              onClose={() => setPageNumberMenuOpen(false)}
              className="w-60 py-1 bg-white border border-slate-300 rounded shadow-lg text-xs"
            >
              <div className="px-3 py-1 font-semibold text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-100">
                Page Number Position
              </div>
              <button
                onClick={() => {
                  updateHf({ showPageNumber: true, pageNumberPosition: 'bottom-right' });
                  setPageNumberMenuOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center space-x-2 text-slate-700"
              >
                <AlignRight className="w-3.5 h-3.5 text-slate-500" />
                <span>Bottom Right (Standard)</span>
              </button>
              <button
                onClick={() => {
                  updateHf({ showPageNumber: true, pageNumberPosition: 'bottom-center' });
                  setPageNumberMenuOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center space-x-2 text-slate-700"
              >
                <AlignCenter className="w-3.5 h-3.5 text-slate-500" />
                <span>Bottom Center</span>
              </button>
              <button
                onClick={() => {
                  updateHf({ showPageNumber: true, pageNumberPosition: 'bottom-left' });
                  setPageNumberMenuOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center space-x-2 text-slate-700"
              >
                <AlignLeft className="w-3.5 h-3.5 text-slate-500" />
                <span>Bottom Left</span>
              </button>
              <button
                onClick={() => {
                  updateHf({ showPageNumber: true, pageNumberPosition: 'top-right' });
                  setPageNumberMenuOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center space-x-2 text-slate-700"
              >
                <AlignRight className="w-3.5 h-3.5 text-slate-500" />
                <span>Top Right (Header)</span>
              </button>

              <div className="border-t border-slate-100 my-1" />
              <div className="px-3 py-1 font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
                Format
              </div>
              <button
                onClick={() => {
                  updateHf({ showPageNumber: true, pageNumberFormat: 'number' });
                  setPageNumberMenuOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-blue-50 text-slate-700"
              >
                Simple Number (1, 2, 3)
              </button>
              <button
                onClick={() => {
                  updateHf({ showPageNumber: true, pageNumberFormat: 'page_of_pages' });
                  setPageNumberMenuOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-blue-50 text-slate-700"
              >
                Page X of Y (Page 1 of 3)
              </button>

              <div className="border-t border-slate-100 my-1" />
              <button
                onClick={() => {
                  updateHf({ showPageNumber: false });
                  setPageNumberMenuOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-red-50 text-red-600 transition-colors"
              >
                Remove Page Numbers
              </button>
            </AnchoredPopover>
          </div>
        </div>
        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Header & Footer</span>
        </div>
      </div>

      {/* 2. OPTIONS GROUP */}
      <div className="flex flex-col justify-between px-3 py-1 border-r border-[#e5e5e5]">
        <div className="flex flex-col space-y-1.5 flex-1 justify-center">
          <label className="flex items-center space-x-2 cursor-pointer hover:text-[#185abd] text-xs">
            <input
              type="checkbox"
              checked={Boolean(hf.differentFirstPage)}
              onChange={(e) => updateHf({ differentFirstPage: e.target.checked })}
              className="rounded text-[#185abd] focus:ring-[#185abd]"
            />
            <span>Different First Page</span>
          </label>
          <label className="flex items-center space-x-2 cursor-pointer hover:text-[#185abd] text-xs">
            <input
              type="checkbox"
              checked={hf.showPageNumber !== false}
              onChange={(e) => updateHf({ showPageNumber: e.target.checked })}
              className="rounded text-[#185abd] focus:ring-[#185abd]"
            />
            <span>Show Page Numbers</span>
          </label>
        </div>
        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Options</span>
        </div>
      </div>

      {/* 3. POSITION / MARGIN RESPECT GROUP */}
      <div className="flex flex-col justify-between px-3 py-1 border-r border-[#e5e5e5]">
        <div className="flex flex-col space-y-1 flex-1 justify-center">
          <div className="flex items-center space-x-2 text-xs">
            <span className="w-28 text-slate-600 text-[11px] flex items-center">
              <ArrowUp className="w-3 h-3 mr-1 text-slate-400" />
              Header from Top:
            </span>
            <input
              type="number"
              min="10"
              max="200"
              step="4"
              value={hf.headerDistance ?? 36}
              onChange={(e) => updateHf({ headerDistance: Math.max(10, Math.min(200, Number(e.target.value) || 36)) })}
              className="w-16 px-1.5 py-0.5 border border-slate-300 rounded text-right text-xs bg-white focus:outline-none focus:ring-1 focus:ring-[#185abd]"
            />
            <span className="text-[10px] text-slate-400">px</span>
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <span className="w-28 text-slate-600 text-[11px] flex items-center">
              <ArrowDown className="w-3 h-3 mr-1 text-slate-400" />
              Footer from Bottom:
            </span>
            <input
              type="number"
              min="10"
              max="200"
              step="4"
              value={hf.footerDistance ?? 36}
              onChange={(e) => updateHf({ footerDistance: Math.max(10, Math.min(200, Number(e.target.value) || 36)) })}
              className="w-16 px-1.5 py-0.5 border border-slate-300 rounded text-right text-xs bg-white focus:outline-none focus:ring-1 focus:ring-[#185abd]"
            />
            <span className="text-[10px] text-slate-400">px</span>
          </div>
        </div>
        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Position</span>
        </div>
      </div>

      {/* 4. PROMINENT WORD-STYLE CLOSE BUTTON */}
      <div className="flex flex-col justify-between items-center px-3 py-1">
        <div className="flex items-center justify-center flex-1">
          <button
            onClick={onCloseHeaderFooter}
            title="Close Header and Footer (Esc)"
            className="flex flex-col items-center justify-center px-4 py-1.5 bg-red-50 hover:bg-red-100 border border-red-300 hover:border-red-400 rounded h-[64px] min-w-[76px] transition-all group shadow-sm"
          >
            <div className="p-1 bg-red-600 text-white rounded-full group-hover:scale-105 transition-transform shadow-xs">
              <X className="w-4 h-4 stroke-[2.5]" />
            </div>
            <span className="text-[10px] font-semibold text-red-700 mt-1 whitespace-nowrap">
              Close Header & Footer
            </span>
          </button>
        </div>
        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Close</span>
        </div>
      </div>
    </div>
  );
};
