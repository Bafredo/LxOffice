import React, { useRef, useState } from 'react';
import { Editor } from '@tiptap/react';
import {
  Paintbrush,
  Square,
  Circle,
  Triangle,
  Star,
  ArrowRight,
  Minus,
  Sparkles,
  AlignLeft,
  AlignRight,
  Upload,
  Layers,
  ChevronDown,
} from 'lucide-react';
import {
  ShapeAttributes,
  ShapeType,
  ShapeFillType,
  ShapeStrokeStyle,
} from '../../extensions/ShapeExtension';
import { AnchoredPopover } from '../Overlay/Overlay';

interface ShapeFormatTabProps {
  editor: Editor | null;
}

export const ShapeFormatTab: React.FC<ShapeFormatTabProps> = ({ editor }) => {
  if (!editor) return null;

  const nodeAttrs: Partial<ShapeAttributes> = editor.getAttributes('shape') || {};
  const shapeType = (nodeAttrs.shapeType as ShapeType) || 'rectangle';
  const width = Number(nodeAttrs.width) || 160;
  const height = Number(nodeAttrs.height) || 90;
  const fillType = (nodeAttrs.fillType as ShapeFillType) || 'solid';
  const fill = nodeAttrs.fill || '#eaf2fc';
  const gradientType = nodeAttrs.gradientType || 'linear';
  const gradientAngle = nodeAttrs.gradientAngle ?? 90;
  const gradientStop1 = nodeAttrs.gradientStop1 || '#60a5fa';
  const gradientStop2 = nodeAttrs.gradientStop2 || '#1e40af';
  const stroke = nodeAttrs.stroke || '#185abd';
  const strokeWidth = Number(nodeAttrs.strokeWidth) || 2;
  const strokeStyle = (nodeAttrs.strokeStyle as ShapeStrokeStyle) || 'solid';
  const shadow = !!nodeAttrs.shadow;
  const opacity = nodeAttrs.opacity ?? 100;
  const wrap = nodeAttrs.wrap || 'square';

  const [showFillMenu, setShowFillMenu] = useState(false);
  const [showOutlineMenu, setShowOutlineMenu] = useState(false);
  const fillTrigger = useRef<HTMLButtonElement>(null);
  const outlineTrigger = useRef<HTMLButtonElement>(null);

  const updateAttrs = (attrs: Partial<ShapeAttributes>) => {
    editor.chain().focus().updateShape(attrs).run();
  };

  const handlePictureFill = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          updateAttrs({
            fillType: 'picture',
            imageFillUrl: reader.result,
          });
          setShowFillMenu(false);
        }
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const themeColors = [
    '#ffffff', // White
    '#eaf2fc', // Soft Blue
    '#185abd', // Word Blue
    '#107c41', // Excel Green
    '#d83b01', // Office Orange
    '#5c2d91', // Purple
    '#008272', // Teal
    '#d13438', // Red
    '#ffb900', // Yellow
    '#242424', // Dark Charcoal
  ];

  return (
    <div className="ribbon-shape-panel flex items-stretch h-[96px] bg-[#fbfbfb] border-b border-[#e5e5e5] px-2 select-none overflow-x-auto text-[11px] text-[#242424]">
      {/* 1. INSERT / CHANGE SHAPE */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
        <div className="flex items-center space-x-1 flex-1">
          <div className="grid grid-cols-4 gap-1">
            <button
              onClick={() => updateAttrs({ shapeType: 'rectangle' })}
              title="Rectangle"
              className={`p-1.5 rounded border ${shapeType === 'rectangle' ? 'bg-blue-100 border-blue-500' : 'bg-white hover:bg-slate-100 border-slate-200'}`}
            >
              <Square className="w-3.5 h-3.5 text-[#185abd]" />
            </button>
            <button
              onClick={() => updateAttrs({ shapeType: 'rounded-rectangle' })}
              title="Rounded Rectangle"
              className={`p-1.5 rounded border ${shapeType === 'rounded-rectangle' ? 'bg-blue-100 border-blue-500' : 'bg-white hover:bg-slate-100 border-slate-200'}`}
            >
              <div className="w-3.5 h-3.5 border-2 border-[#185abd] rounded-sm" />
            </button>
            <button
              onClick={() => updateAttrs({ shapeType: 'oval' })}
              title="Oval"
              className={`p-1.5 rounded border ${shapeType === 'oval' ? 'bg-blue-100 border-blue-500' : 'bg-white hover:bg-slate-100 border-slate-200'}`}
            >
              <Circle className="w-3.5 h-3.5 text-[#185abd]" />
            </button>
            <button
              onClick={() => updateAttrs({ shapeType: 'triangle' })}
              title="Triangle"
              className={`p-1.5 rounded border ${shapeType === 'triangle' ? 'bg-blue-100 border-blue-500' : 'bg-white hover:bg-slate-100 border-slate-200'}`}
            >
              <Triangle className="w-3.5 h-3.5 text-[#185abd]" />
            </button>
            <button
              onClick={() => updateAttrs({ shapeType: 'diamond' })}
              title="Diamond"
              className={`p-1.5 rounded border ${shapeType === 'diamond' ? 'bg-blue-100 border-blue-500' : 'bg-white hover:bg-slate-100 border-slate-200'}`}
            >
              <div className="w-3 h-3 border-2 border-[#185abd] rotate-45 mx-auto" />
            </button>
            <button
              onClick={() => updateAttrs({ shapeType: 'arrow' })}
              title="Arrow"
              className={`p-1.5 rounded border ${shapeType === 'arrow' ? 'bg-blue-100 border-blue-500' : 'bg-white hover:bg-slate-100 border-slate-200'}`}
            >
              <ArrowRight className="w-3.5 h-3.5 text-[#185abd]" />
            </button>
            <button
              onClick={() => updateAttrs({ shapeType: 'star' })}
              title="Star"
              className={`p-1.5 rounded border ${shapeType === 'star' ? 'bg-blue-100 border-blue-500' : 'bg-white hover:bg-slate-100 border-slate-200'}`}
            >
              <Star className="w-3.5 h-3.5 text-[#185abd]" />
            </button>
            <button
              onClick={() => updateAttrs({ shapeType: 'line' })}
              title="Line"
              className={`p-1.5 rounded border ${shapeType === 'line' ? 'bg-blue-100 border-blue-500' : 'bg-white hover:bg-slate-100 border-slate-200'}`}
            >
              <Minus className="w-3.5 h-3.5 text-[#185abd]" />
            </button>
          </div>
        </div>
        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Change Shape</span>
        </div>
      </div>

      {/* 2. SHAPE STYLES (FILL, OUTLINE, EFFECTS) */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
        <div className="flex items-center space-x-2 flex-1">
          {/* Shape Fill Dropdown */}
          <div className="relative">
            <button
              ref={fillTrigger}
              onClick={() => setShowFillMenu(!showFillMenu)}
              className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[54px]"
              title="Shape Fill"
            >
              <div className="p-1.5 bg-blue-50 border border-blue-300 rounded flex items-center justify-center">
                <Paintbrush className="w-4 h-4 text-[#185abd]" />
              </div>
              <div className="flex items-center text-[10px] mt-1 space-x-0.5">
                <span>Fill</span>
                <ChevronDown className="w-3 h-3 text-slate-500" />
              </div>
            </button>

            <AnchoredPopover
              anchor={fillTrigger.current}
              open={showFillMenu}
              onClose={() => setShowFillMenu(false)}
              className="w-56 p-2 space-y-2 text-xs"
            >
              <div>
                <span className="font-semibold text-slate-600 block mb-1">Theme Colors</span>
                <div className="grid grid-cols-5 gap-1.5">
                  {themeColors.map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        updateAttrs({ fillType: 'solid', fill: c });
                        setShowFillMenu(false);
                      }}
                      title={c}
                      style={{ backgroundColor: c }}
                      className={`w-6 h-6 rounded border ${fill === c && fillType === 'solid' ? 'ring-2 ring-blue-600' : 'border-slate-300'}`}
                    />
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200 pt-1.5 space-y-1">
                <button
                  onClick={() => {
                    updateAttrs({ fillType: 'none' });
                    setShowFillMenu(false);
                  }}
                  className="w-full text-left px-2 py-1 rounded hover:bg-slate-100 flex items-center space-x-2"
                >
                  <div className="w-4 h-4 border border-dashed border-slate-400 rounded-sm" />
                  <span>No Fill</span>
                </button>

                {/* Picture Fill */}
                <button
                  onClick={handlePictureFill}
                  className="w-full text-left px-2 py-1 rounded hover:bg-slate-100 flex items-center space-x-2"
                >
                  <Upload className="w-4 h-4 text-violet-600" />
                  <span className="font-medium text-violet-900">Picture as Fill...</span>
                </button>
              </div>

              {/* Gradient Presets */}
              <div className="border-t border-slate-200 pt-1.5">
                <span className="font-semibold text-slate-600 block mb-1">Gradient Fill</span>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    onClick={() => {
                      updateAttrs({
                        fillType: 'gradient',
                        gradientType: 'linear',
                        gradientAngle: 90,
                        gradientStop1: '#93c5fd',
                        gradientStop2: '#1d4ed8',
                      });
                      setShowFillMenu(false);
                    }}
                    className="px-2 py-1 bg-gradient-to-r from-blue-300 to-blue-700 text-white rounded text-[10px] font-medium"
                  >
                    Blue Linear
                  </button>
                  <button
                    onClick={() => {
                      updateAttrs({
                        fillType: 'gradient',
                        gradientType: 'linear',
                        gradientAngle: 45,
                        gradientStop1: '#fde047',
                        gradientStop2: '#ea580c',
                      });
                      setShowFillMenu(false);
                    }}
                    className="px-2 py-1 bg-gradient-to-r from-amber-300 to-orange-600 text-white rounded text-[10px] font-medium"
                  >
                    Sunset Angle
                  </button>
                  <button
                    onClick={() => {
                      updateAttrs({
                        fillType: 'gradient',
                        gradientType: 'linear',
                        gradientAngle: 90,
                        gradientStop1: '#86efac',
                        gradientStop2: '#15803d',
                      });
                      setShowFillMenu(false);
                    }}
                    className="px-2 py-1 bg-gradient-to-r from-green-300 to-green-700 text-white rounded text-[10px] font-medium"
                  >
                    Emerald Linear
                  </button>
                  <button
                    onClick={() => {
                      updateAttrs({
                        fillType: 'gradient',
                        gradientType: 'radial',
                        gradientStop1: '#f472b6',
                        gradientStop2: '#831843',
                      });
                      setShowFillMenu(false);
                    }}
                    className="px-2 py-1 bg-gradient-to-br from-pink-400 to-pink-900 text-white rounded text-[10px] font-medium"
                  >
                    Radial Rose
                  </button>
                </div>
              </div>
            </AnchoredPopover>
          </div>

          {/* Shape Outline Dropdown */}
          <div className="relative">
            <button
              ref={outlineTrigger}
              onClick={() => setShowOutlineMenu(!showOutlineMenu)}
              className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[54px]"
              title="Shape Outline"
            >
              <div className="p-1.5 bg-slate-50 border border-slate-300 rounded flex items-center justify-center">
                <div
                  className="w-4 h-4 rounded-sm border-2"
                  style={{ borderColor: stroke }}
                />
              </div>
              <div className="flex items-center text-[10px] mt-1 space-x-0.5">
                <span>Outline</span>
                <ChevronDown className="w-3 h-3 text-slate-500" />
              </div>
            </button>

            <AnchoredPopover
              anchor={outlineTrigger.current}
              open={showOutlineMenu}
              onClose={() => setShowOutlineMenu(false)}
              className="w-56 p-2 space-y-2 text-xs"
            >
              <div>
                <span className="font-semibold text-slate-600 block mb-1">Outline Color</span>
                <div className="grid grid-cols-5 gap-1.5">
                  {themeColors.map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        updateAttrs({ stroke: c, strokeWidth: strokeWidth || 2 });
                        setShowOutlineMenu(false);
                      }}
                      title={c}
                      style={{ backgroundColor: c }}
                      className={`w-6 h-6 rounded border ${stroke === c ? 'ring-2 ring-blue-600' : 'border-slate-300'}`}
                    />
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200 pt-1.5">
                <span className="font-semibold text-slate-600 block mb-1">Outline Weight</span>
                <div className="grid grid-cols-3 gap-1">
                  {[0.5, 1, 1.5, 2, 3, 4.5].map((w) => (
                    <button
                      key={w}
                      onClick={() => {
                        updateAttrs({ strokeWidth: w });
                        setShowOutlineMenu(false);
                      }}
                      className={`px-1.5 py-0.5 border rounded text-[10px] ${strokeWidth === w ? 'bg-blue-100 border-blue-500 font-bold' : 'bg-slate-100 hover:bg-slate-200'}`}
                    >
                      {w} pt
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200 pt-1.5">
                <span className="font-semibold text-slate-600 block mb-1">Dashes</span>
                <div className="flex items-center space-x-1">
                  {(['solid', 'dashed', 'dotted'] as ShapeStrokeStyle[]).map((style) => (
                    <button
                      key={style}
                      onClick={() => {
                        updateAttrs({ strokeStyle: style });
                        setShowOutlineMenu(false);
                      }}
                      className={`flex-1 py-1 border rounded text-[10px] capitalize ${strokeStyle === style ? 'bg-blue-100 border-blue-500 font-bold' : 'bg-slate-100 hover:bg-slate-200'}`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>
            </AnchoredPopover>
          </div>

          {/* Shadow & Opacity */}
          <div className="flex flex-col space-y-1">
            <span className="text-[10px] text-slate-500 font-medium">Effects</span>
            <button
              onClick={() => updateAttrs({ shadow: !shadow })}
              className={`px-2 py-0.5 border rounded text-[10px] ${shadow ? 'bg-blue-100 border-blue-400 font-medium text-blue-900' : 'bg-slate-100 hover:bg-slate-200'}`}
              title="Shape Shadow"
            >
              Shadow {shadow ? '✓' : ''}
            </button>
            <div className="flex items-center space-x-1">
              <span className="text-[9px] text-slate-400">Opacity:</span>
              <button
                onClick={() => updateAttrs({ opacity: opacity === 100 ? 70 : 100 })}
                className="px-1.5 py-0.5 text-[9px] bg-slate-100 hover:bg-slate-200 border rounded"
              >
                {opacity}%
              </button>
            </div>
          </div>
        </div>
        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Shape Styles</span>
        </div>
      </div>

      {/* 3. ARRANGE & TEXT WRAPPING */}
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
        </div>
        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Arrange</span>
        </div>
      </div>

      {/* 4. SIZE & SNAP TO DOCUMENT LINES */}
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
