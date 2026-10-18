import React, { useState } from 'react';
import { Editor } from '@tiptap/react';
import {
  Image as ImageIcon,
  Sliders,
  Maximize2,
  Minimize2,
  RotateCcw,
  Square,
  AlignLeft,
  AlignRight,
  Sun,
  Contrast,
  Sparkles,
  Layers,
  Upload,
} from 'lucide-react';
import { ImageAttributes } from '../../extensions/ResizableImageExtension';

interface PictureFormatTabProps {
  editor: Editor | null;
}

export const PictureFormatTab: React.FC<PictureFormatTabProps> = ({ editor }) => {
  if (!editor) return null;

  // Retrieve current active image attributes
  const nodeAttrs: Partial<ImageAttributes> = editor.getAttributes('image') || {};
  const width = Number(nodeAttrs.width) || 260;
  const height = Number(nodeAttrs.height) || 180;
  const wrap = nodeAttrs.wrap || 'square';
  const borderWidth = Number(nodeAttrs.borderWidth) || 0;
  const borderColor = nodeAttrs.borderColor || '#185abd';
  const borderStyle = nodeAttrs.borderStyle || 'solid';
  const borderRadius = Number(nodeAttrs.borderRadius) || 0;
  const shadow = !!nodeAttrs.shadow;
  const brightness = nodeAttrs.brightness ?? 100;
  const contrast = nodeAttrs.contrast ?? 100;
  const grayscale = nodeAttrs.grayscale ?? 0;
  const sepia = nodeAttrs.sepia ?? 0;
  const blur = nodeAttrs.blur ?? 0;

  const updateAttrs = (attrs: Partial<ImageAttributes>) => {
    editor.chain().focus().updateImage(attrs).run();
  };

  const handleFileChange = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          updateAttrs({ src: reader.result });
        }
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  // Color swatches for border
  const borderColors = [
    '#185abd', // Word Blue
    '#000000', // Black
    '#505050', // Slate Gray
    '#d83b01', // Orange
    '#107c41', // Excel Green
    '#5c2d91', // Purple
    '#008272', // Teal
    '#a80000', // Crimson
  ];

  return (
    <div className="ribbon-picture-panel flex items-stretch h-[96px] bg-[#fbfbfb] border-b border-[#e5e5e5] px-2 select-none overflow-x-auto text-[11px] text-[#242424]">
      {/* 1. ADJUST & CORRECTIONS */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
        <div className="flex items-center space-x-2 flex-1">
          {/* Quick Presets */}
          <div className="flex flex-col space-y-1">
            <span className="text-[10px] text-slate-500 font-medium">Corrections & Tone</span>
            <div className="grid grid-cols-4 gap-1">
              <button
                onClick={() => updateAttrs({ brightness: 100, contrast: 100, grayscale: 0, sepia: 0, blur: 0 })}
                title="Normal"
                className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 border rounded text-[10px]"
              >
                Normal
              </button>
              <button
                onClick={() => updateAttrs({ grayscale: 100, sepia: 0 })}
                title="Grayscale"
                className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 border rounded text-[10px]"
              >
                Gray
              </button>
              <button
                onClick={() => updateAttrs({ sepia: 85, grayscale: 0 })}
                title="Sepia"
                className="px-1.5 py-0.5 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded text-[10px] text-amber-900"
              >
                Sepia
              </button>
              <button
                onClick={() => updateAttrs({ contrast: 130, brightness: 110 })}
                title="Vivid"
                className="px-1.5 py-0.5 bg-blue-50 hover:bg-blue-100 border border-blue-300 rounded text-[10px] text-blue-900"
              >
                Vivid
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1">
              <button
                onClick={() => updateAttrs({ contrast: 140, brightness: 90 })}
                title="High Contrast"
                className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 border rounded text-[10px]"
              >
                Contrast
              </button>
              <button
                onClick={() => updateAttrs({ blur: 2 })}
                title="Soft Blur"
                className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 border rounded text-[10px]"
              >
                Soft
              </button>
              <button
                onClick={() => updateAttrs({ brightness: 120, contrast: 105 })}
                title="Brighten"
                className="px-1.5 py-0.5 bg-yellow-50 hover:bg-yellow-100 border border-yellow-300 rounded text-[10px] text-yellow-900"
              >
                +Bright
              </button>
              <button
                onClick={() => updateAttrs({ brightness: 80, contrast: 115 })}
                title="Darken"
                className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 border rounded text-[10px]"
              >
                -Bright
              </button>
            </div>
          </div>

          {/* Reset Picture Button */}
          <button
            onClick={() =>
              updateAttrs({
                brightness: 100,
                contrast: 100,
                grayscale: 0,
                sepia: 0,
                blur: 0,
                borderWidth: 0,
                borderRadius: 0,
                shadow: false,
              })
            }
            title="Reset Picture formatting and adjustments"
            className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[48px]"
          >
            <div className="p-1 bg-rose-50 border border-rose-200 rounded">
              <RotateCcw className="w-4 h-4 text-rose-600" />
            </div>
            <span className="text-[9px] mt-1 text-center leading-tight">Reset</span>
          </button>
        </div>
        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Adjust</span>
        </div>
      </div>

      {/* 2. PICTURE BORDER & STYLES */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
        <div className="flex items-center space-x-2 flex-1">
          {/* Border Color & Weight */}
          <div className="flex flex-col space-y-1">
            <span className="text-[10px] text-slate-500 font-medium">Picture Border</span>
            <div className="flex items-center space-x-1">
              {borderColors.map((col) => (
                <button
                  key={col}
                  onClick={() => updateAttrs({ borderColor: col, borderWidth: borderWidth || 2 })}
                  title={col}
                  style={{ backgroundColor: col }}
                  className={`w-3.5 h-3.5 rounded-sm border ${borderColor === col && borderWidth > 0 ? 'ring-1 ring-offset-1 ring-blue-600 scale-110' : 'border-slate-300'}`}
                />
              ))}
            </div>
            <div className="flex items-center space-x-1.5 pt-0.5">
              <select
                value={borderWidth}
                onChange={(e) => updateAttrs({ borderWidth: Number(e.target.value) })}
                className="h-5 text-[10px] border border-slate-300 rounded px-1 bg-white"
                title="Border Width"
              >
                <option value={0}>No Border</option>
                <option value={1}>1 pt</option>
                <option value={2}>2 pt</option>
                <option value={3}>3 pt</option>
                <option value={4}>4.5 pt</option>
                <option value={6}>6 pt</option>
              </select>

              <select
                value={borderStyle}
                onChange={(e) => updateAttrs({ borderStyle: e.target.value as any })}
                className="h-5 text-[10px] border border-slate-300 rounded px-1 bg-white"
                title="Border Style"
              >
                <option value="solid">Solid</option>
                <option value="dashed">Dashed</option>
                <option value="dotted">Dotted</option>
              </select>
            </div>
          </div>

          {/* Corner Radius & Shadow */}
          <div className="flex flex-col space-y-1">
            <span className="text-[10px] text-slate-500 font-medium">Effects & Shape</span>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => updateAttrs({ borderRadius: borderRadius === 0 ? 8 : 0 })}
                className={`px-1.5 py-0.5 border rounded text-[10px] ${borderRadius > 0 ? 'bg-blue-100 border-blue-400 font-medium text-blue-900' : 'bg-slate-100 hover:bg-slate-200'}`}
                title="Rounded Corners"
              >
                Rounded ({borderRadius}px)
              </button>
              <button
                onClick={() => updateAttrs({ shadow: !shadow })}
                className={`px-1.5 py-0.5 border rounded text-[10px] ${shadow ? 'bg-blue-100 border-blue-400 font-medium text-blue-900' : 'bg-slate-100 hover:bg-slate-200'}`}
                title="Drop Shadow Effect"
              >
                Shadow
              </button>
            </div>
            <div className="flex items-center space-x-1 pt-0.5">
              <button
                onClick={() => updateAttrs({ borderRadius: 0 })}
                className="px-1 py-0.5 text-[9px] bg-slate-100 hover:bg-slate-200 border rounded"
              >
                Square
              </button>
              <button
                onClick={() => updateAttrs({ borderRadius: 12 })}
                className="px-1 py-0.5 text-[9px] bg-slate-100 hover:bg-slate-200 border rounded"
              >
                Smooth
              </button>
              <button
                onClick={() => updateAttrs({ borderRadius: 9999 })}
                className="px-1 py-0.5 text-[9px] bg-slate-100 hover:bg-slate-200 border rounded"
              >
                Pill/Oval
              </button>
            </div>
          </div>
        </div>
        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Picture Styles</span>
        </div>
      </div>

      {/* 3. ARRANGE & WRAPPING */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
        <div className="flex items-center space-x-1 flex-1">
          <button
            onClick={() => updateAttrs({ wrap: 'square' })}
            className={`flex flex-col items-center justify-center p-1 rounded h-[64px] w-[50px] ${wrap === 'square' ? 'bg-[#e5eefb] border border-[#185abd] text-[#185abd]' : 'hover:bg-[#edebe9]'}`}
            title="Square Wrapping (Text flows down the right side)"
          >
            <AlignLeft className="w-4 h-4 mb-1" />
            <span className="text-[9px] text-center leading-tight">Square (Left)</span>
          </button>
          <button
            onClick={() => updateAttrs({ wrap: 'right' })}
            className={`flex flex-col items-center justify-center p-1 rounded h-[64px] w-[50px] ${wrap === 'right' ? 'bg-[#e5eefb] border border-[#185abd] text-[#185abd]' : 'hover:bg-[#edebe9]'}`}
            title="Right Wrapping (Text flows down the left side)"
          >
            <AlignRight className="w-4 h-4 mb-1" />
            <span className="text-[9px] text-center leading-tight">Right</span>
          </button>
          <button
            onClick={() => updateAttrs({ wrap: 'inline' })}
            className={`flex flex-col items-center justify-center p-1 rounded h-[64px] w-[50px] ${wrap === 'inline' ? 'bg-[#e5eefb] border border-[#185abd] text-[#185abd]' : 'hover:bg-[#edebe9]'}`}
            title="In Line with Text"
          >
            <Square className="w-4 h-4 mb-1" />
            <span className="text-[9px] text-center leading-tight">Inline</span>
          </button>
          <button
            onClick={handleFileChange}
            className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[50px]"
            title="Change Picture"
          >
            <Upload className="w-4 h-4 text-slate-700 mb-1" />
            <span className="text-[9px] text-center leading-tight">Change Pic</span>
          </button>
        </div>
        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Arrange</span>
        </div>
      </div>

      {/* 4. SIZE & EXACT LINE HEIGHT SNAPPING */}
      <div className="flex flex-col justify-between items-center px-2 py-1">
        <div className="flex items-center space-x-2 flex-1">
          {/* Dimension Inputs */}
          <div className="flex flex-col space-y-1">
            <div className="flex items-center space-x-1">
              <span className="text-[10px] text-slate-500 w-4">W:</span>
              <input
                type="number"
                value={width}
                onChange={(e) => updateAttrs({ width: Math.max(30, Number(e.target.value)) })}
                className="w-14 h-5 text-[10px] border border-slate-300 rounded px-1"
              />
              <span className="text-[10px] text-slate-400">px</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="text-[10px] text-slate-500 w-4">H:</span>
              <input
                type="number"
                value={height}
                onChange={(e) => updateAttrs({ height: Math.max(20, Number(e.target.value)) })}
                className="w-14 h-5 text-[10px] border border-slate-300 rounded px-1"
              />
              <span className="text-[10px] text-slate-400">px</span>
            </div>
          </div>

          {/* Snap to Document Lines */}
          <div className="flex flex-col space-y-1">
            <span className="text-[9px] text-slate-500 font-medium">Snap to Exact Lines</span>
            <div className="grid grid-cols-2 gap-1">
              <button
                onClick={() => updateAttrs({ height: 48 })}
                className="px-1 py-0.5 bg-slate-100 hover:bg-slate-200 border rounded text-[9px]"
                title="2 Document Lines (48px)"
              >
                2 Lines
              </button>
              <button
                onClick={() => updateAttrs({ height: 72 })}
                className="px-1 py-0.5 bg-slate-100 hover:bg-slate-200 border rounded text-[9px]"
                title="3 Document Lines (72px)"
              >
                3 Lines
              </button>
              <button
                onClick={() => updateAttrs({ height: 96 })}
                className="px-1 py-0.5 bg-slate-100 hover:bg-slate-200 border rounded text-[9px]"
                title="4 Document Lines (96px)"
              >
                4 Lines
              </button>
              <button
                onClick={() => updateAttrs({ height: 120 })}
                className="px-1 py-0.5 bg-slate-100 hover:bg-slate-200 border rounded text-[9px]"
                title="5 Document Lines (120px)"
              >
                5 Lines
              </button>
            </div>
          </div>
        </div>
        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Size & Spacing</span>
        </div>
      </div>
    </div>
  );
};
