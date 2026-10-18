import React, { useRef, useState } from 'react';
import {
  FileText,
  FilePlus,
  Table as TableIcon,
  Image,
  Shapes,
  Type,
  Hash,
  Divide,
  Minus,
  Smile,
  ChevronDown,
} from 'lucide-react';
import { Editor } from '@tiptap/react';
import { AnchoredPopover } from '../Overlay/Overlay';

interface InsertTabProps {
  editor: Editor | null;
}

export const InsertTab: React.FC<InsertTabProps> = ({ editor }) => {
  const [showTablePicker, setShowTablePicker] = useState(false);
  const [hoverRows, setHoverRows] = useState(0);
  const [hoverCols, setHoverCols] = useState(0);
  const tableTrigger = useRef<HTMLButtonElement>(null);

  if (!editor) return null;

  const insertTable = (rows: number, cols: number) => {
    editor.chain().focus().insertTable({ rows, cols, withHeaderRow: true }).run();
    setShowTablePicker(false);
  };

  const insertImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/gif,image/webp,image/svg+xml';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') editor.chain().focus().setImage({ src: reader.result, alt: file.name }).run();
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const insertHorizontalRule = () => {
    editor.chain().focus().setHorizontalRule().run();
  };

  return (
    <div className="ribbon-panel flex items-stretch h-[96px] bg-[#fbfbfb] border-b border-[#e5e5e5] px-2 select-none overflow-x-auto text-[11px] text-[#242424]">
      {/* 1. PAGES GROUP */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
        <div className="flex items-center space-x-2 flex-1">
          <button
            disabled
            title="Page Break — planned"
            className="flex flex-col items-center justify-center p-1.5 rounded h-[64px] w-[56px] opacity-45 cursor-not-allowed"
          >
            <div className="p-1 bg-blue-50 border border-blue-200 rounded">
              <FilePlus className="w-5 h-5 text-[#185abd]" />
            </div>
            <span className="text-[10px] mt-1 text-center">Page Break</span>
          </button>
        </div>
        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Pages</span>
        </div>
      </div>

      {/* 2. TABLES GROUP */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5] relative">
        <div className="flex items-center space-x-1 flex-1">
          <div className="relative">
            <button
              ref={tableTrigger}
              onClick={() => setShowTablePicker(!showTablePicker)}
              title="Insert Table"
              className="flex flex-col items-center justify-center p-1.5 hover:bg-[#edebe9] rounded h-[64px] w-[56px]"
            >
              <div className="p-1 bg-emerald-50 border border-emerald-200 rounded">
                <TableIcon className="w-5 h-5 text-emerald-700" />
              </div>
              <span className="text-[10px] mt-1 flex items-center">
                Table <ChevronDown className="w-2.5 h-2.5 ml-0.5" />
              </span>
            </button>

            {/* Interactive Grid Picker */}
            <AnchoredPopover anchor={tableTrigger.current} open={showTablePicker} onClose={() => setShowTablePicker(false)} className="p-3 w-64">
                <div className="text-xs font-semibold text-slate-700 mb-2">
                  Insert Table {hoverRows > 0 ? `(${hoverRows}x${hoverCols})` : ''}
                </div>
                <div className="grid grid-cols-8 gap-1 mb-2">
                  {Array.from({ length: 10 }).map((_, r) =>
                    Array.from({ length: 8 }).map((_, c) => (
                      <div
                        key={`${r}-${c}`}
                        onMouseEnter={() => {
                          setHoverRows(r + 1);
                          setHoverCols(c + 1);
                        }}
                        onClick={() => insertTable(r + 1, c + 1)}
                        className={`w-5 h-5 border cursor-pointer ${
                          r < hoverRows && c < hoverCols
                            ? 'bg-[#c7e0f4] border-[#185abd]'
                            : 'bg-slate-50 border-slate-300'
                        }`}
                      />
                    ))
                  )}
                </div>
            </AnchoredPopover>
          </div>
        </div>
        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Tables</span>
        </div>
      </div>

      {/* 3. ILLUSTRATIONS GROUP */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
        <div className="flex items-center space-x-2 flex-1">
          <button
            onClick={insertImage}
            title="Pictures"
            className="flex flex-col items-center justify-center p-1.5 hover:bg-[#edebe9] rounded h-[64px] w-[54px]"
          >
            <div className="p-1 bg-violet-50 border border-violet-200 rounded">
              <Image className="w-5 h-5 text-violet-700" />
            </div>
            <span className="text-[10px] mt-1">Pictures</span>
          </button>

          <button
            disabled
            title="Shapes — planned"
            className="flex flex-col items-center justify-center p-1.5 rounded h-[64px] w-[54px] opacity-45 cursor-not-allowed"
          >
            <div className="p-1 bg-amber-50 border border-amber-200 rounded">
              <Shapes className="w-5 h-5 text-amber-700" />
            </div>
            <span className="text-[10px] mt-1">Shapes</span>
          </button>

          <button
            onClick={() => editor.commands.insertContent(' ⭐ ')}
            title="Icons & Symbols"
            className="flex flex-col items-center justify-center p-1.5 hover:bg-[#edebe9] rounded h-[64px] w-[54px]"
          >
            <div className="p-1 bg-slate-50 border border-slate-200 rounded">
              <Smile className="w-5 h-5 text-slate-700" />
            </div>
            <span className="text-[10px] mt-1">Icons</span>
          </button>
        </div>
        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Illustrations</span>
        </div>
      </div>

      {/* 4. HEADER & FOOTER GROUP */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
        <div className="flex flex-col space-y-1 flex-1 justify-center">
          <button
            disabled title="Headers — planned"
            className="flex items-center space-x-1.5 px-2 py-0.5 rounded opacity-45 cursor-not-allowed"
          >
            <FileText className="w-3.5 h-3.5 text-[#185abd]" />
            <span>Header</span>
          </button>

          <button
            disabled title="Footers — planned"
            className="flex items-center space-x-1.5 px-2 py-0.5 rounded opacity-45 cursor-not-allowed"
          >
            <FileText className="w-3.5 h-3.5 text-slate-600" />
            <span>Footer</span>
          </button>

          <button
            disabled title="Page Number — planned"
            className="flex items-center space-x-1.5 px-2 py-0.5 rounded opacity-45 cursor-not-allowed"
          >
            <Hash className="w-3.5 h-3.5 text-slate-600" />
            <span>Page Number</span>
          </button>
        </div>
        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Header & Footer</span>
        </div>
      </div>

      {/* 5. TEXT & SYMBOLS GROUP */}
      <div className="flex flex-col justify-between items-center px-2 py-1">
        <div className="flex items-center space-x-2 flex-1">
          <button
            disabled title="Text Box — planned"
            className="flex flex-col items-center justify-center p-1.5 rounded h-[64px] w-[56px] opacity-45 cursor-not-allowed"
          >
            <div className="p-1 bg-slate-50 border border-slate-200 rounded">
              <Type className="w-5 h-5 text-slate-700" />
            </div>
            <span className="text-[10px] mt-1">Text Box</span>
          </button>

          <button
            onClick={insertHorizontalRule}
            title="Horizontal Line"
            className="flex flex-col items-center justify-center p-1.5 hover:bg-[#edebe9] rounded h-[64px] w-[56px]"
          >
            <div className="p-1 bg-slate-50 border border-slate-200 rounded">
              <Minus className="w-5 h-5 text-slate-700" />
            </div>
            <span className="text-[10px] mt-1">Divider</span>
          </button>
        </div>
        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Text</span>
        </div>
      </div>
    </div>
  );
};
