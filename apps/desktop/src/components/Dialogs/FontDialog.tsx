import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Editor } from '@tiptap/react';
import { OverlayPortal, overlayLayers } from '../Overlay/Overlay';
import { UnderlineLineStyle } from '../../extensions/StyledUnderline';

interface FontDialogProps {
  open: boolean;
  onClose: () => void;
  editor: Editor | null;
}

export const FontDialog: React.FC<FontDialogProps> = ({ open, onClose, editor }) => {
  const [activeTab, setActiveTab] = useState<'font' | 'advanced'>('font');
  const [fontFamily, setFontFamily] = useState('Calibri');
  const [fontStyle, setFontStyle] = useState<'regular' | 'italic' | 'bold' | 'bold-italic'>('regular');
  const [fontSize, setFontSize] = useState('11');
  const [fontColor, setFontColor] = useState('#000000');
  const [underlineStyle, setUnderlineStyle] = useState<UnderlineLineStyle | 'none'>('none');
  const [underlineColor, setUnderlineColor] = useState('#000000');
  
  // Effects
  const [strikethrough, setStrikethrough] = useState(false);
  const [doubleStrike, setDoubleStrike] = useState(false);
  const [superscript, setSuperscript] = useState(false);
  const [subscript, setSubscript] = useState(false);
  const [smallCaps, setSmallCaps] = useState(false);
  const [allCaps, setAllCaps] = useState(false);

  // Advanced tab
  const [spacing, setSpacing] = useState('normal');
  const [scale, setScale] = useState('100%');

  if (!open || !editor) return null;

  const handleApply = () => {
    let chain = editor.chain().focus();

    // Font Family
    if (fontFamily) {
      chain = chain.setFontFamily(fontFamily);
    }

    // Font Size
    if (fontSize) {
      chain = (chain as any).setFontSize?.(`${fontSize}pt`) || chain;
    }

    // Bold / Italic
    if (fontStyle === 'bold' || fontStyle === 'bold-italic') {
      chain = chain.setBold();
    } else {
      chain = chain.unsetBold();
    }

    if (fontStyle === 'italic' || fontStyle === 'bold-italic') {
      chain = chain.setItalic();
    } else {
      chain = chain.unsetItalic();
    }

    // Color
    if (fontColor) {
      chain = chain.setColor(fontColor);
    }

    // Underline
    if (underlineStyle && underlineStyle !== 'none') {
      chain = chain.setMark('underline', { lineStyle: underlineStyle, lineColor: underlineColor });
    } else {
      chain = chain.unsetMark('underline');
    }

    // Strike
    if (strikethrough || doubleStrike) {
      chain = chain.setStrike();
    } else {
      chain = chain.unsetStrike();
    }

    // Sub / Super
    if (subscript) {
      chain = chain.setSubscript();
    } else {
      chain = chain.unsetSubscript();
    }

    if (superscript) {
      chain = chain.setSuperscript();
    } else {
      chain = chain.unsetSuperscript();
    }

    chain.run();
    onClose();
  };

  return (
    <OverlayPortal>
      <div
        className="fixed inset-0 flex items-center justify-center bg-black/40 p-4 select-none font-fluent text-xs"
        style={{ zIndex: overlayLayers.dialog }}
        onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <div className="w-full max-w-lg rounded bg-[#f0f0f0] border border-slate-300 shadow-2xl overflow-hidden flex flex-col">
          {/* Title Bar */}
          <div className="flex items-center justify-between px-3 py-1.5 bg-[#185abd] text-white">
            <span className="font-semibold text-xs">Font</span>
            <button onClick={onClose} className="p-0.5 hover:bg-white/20 rounded">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Tab Selector */}
          <div className="flex border-b border-slate-300 bg-slate-200 px-3 pt-1">
            <button
              onClick={() => setActiveTab('font')}
              className={`px-4 py-1 rounded-t border-t border-x transition-colors ${
                activeTab === 'font'
                  ? 'bg-white border-slate-300 font-semibold text-slate-800'
                  : 'border-transparent text-slate-600 hover:text-black'
              }`}
            >
              Font
            </button>
            <button
              onClick={() => setActiveTab('advanced')}
              className={`px-4 py-1 rounded-t border-t border-x transition-colors ${
                activeTab === 'advanced'
                  ? 'bg-white border-slate-300 font-semibold text-slate-800'
                  : 'border-transparent text-slate-600 hover:text-black'
              }`}
            >
              Advanced
            </button>
          </div>

          {/* Tab Body */}
          <div className="p-4 bg-white space-y-4">
            {activeTab === 'font' ? (
              <>
                <div className="grid grid-cols-3 gap-3">
                  {/* Font Family */}
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Font:</label>
                    <select
                      value={fontFamily}
                      onChange={(e) => setFontFamily(e.target.value)}
                      className="w-full h-24 border border-slate-300 rounded p-1 outline-none"
                      size={5}
                    >
                      {['Calibri', 'Aptos', 'Arial', 'Times New Roman', 'Segoe UI', 'Georgia', 'Courier New', 'Verdana'].map(
                        (f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  {/* Font Style */}
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Font style:</label>
                    <select
                      value={fontStyle}
                      onChange={(e) => setFontStyle(e.target.value as any)}
                      className="w-full h-24 border border-slate-300 rounded p-1 outline-none"
                      size={5}
                    >
                      <option value="regular">Regular</option>
                      <option value="italic">Italic</option>
                      <option value="bold">Bold</option>
                      <option value="bold-italic">Bold Italic</option>
                    </select>
                  </div>

                  {/* Size */}
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Size:</label>
                    <select
                      value={fontSize}
                      onChange={(e) => setFontSize(e.target.value)}
                      className="w-full h-24 border border-slate-300 rounded p-1 outline-none"
                      size={5}
                    >
                      {['8', '9', '10', '11', '12', '14', '16', '18', '20', '24', '28', '36', '48', '72'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Color & Underline Grid */}
                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-200">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Font color:</label>
                    <input
                      type="color"
                      value={fontColor}
                      onChange={(e) => setFontColor(e.target.value)}
                      className="w-full h-7 border border-slate-300 rounded cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Underline style:</label>
                    <select
                      value={underlineStyle}
                      onChange={(e) => setUnderlineStyle(e.target.value as any)}
                      className="w-full h-7 border border-slate-300 rounded px-1 outline-none bg-white"
                    >
                      <option value="none">(none)</option>
                      <option value="solid">Single</option>
                      <option value="double">Double</option>
                      <option value="dotted">Dotted</option>
                      <option value="dashed">Dashed</option>
                      <option value="wavy">Wavy</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Underline color:</label>
                    <input
                      type="color"
                      value={underlineColor}
                      disabled={underlineStyle === 'none'}
                      onChange={(e) => setUnderlineColor(e.target.value)}
                      className="w-full h-7 border border-slate-300 rounded cursor-pointer disabled:opacity-40"
                    />
                  </div>
                </div>

                {/* Effects Checkboxes */}
                <div className="pt-2 border-t border-slate-200">
                  <div className="font-semibold text-slate-700 mb-2">Effects</div>
                  <div className="grid grid-cols-2 gap-y-1.5 text-slate-700">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={strikethrough}
                        onChange={(e) => setStrikethrough(e.target.checked)}
                      />
                      <span>Strikethrough</span>
                    </label>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={doubleStrike}
                        onChange={(e) => setDoubleStrike(e.target.checked)}
                      />
                      <span>Double strikethrough</span>
                    </label>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={superscript}
                        onChange={(e) => {
                          setSuperscript(e.target.checked);
                          if (e.target.checked) setSubscript(false);
                        }}
                      />
                      <span>Superscript</span>
                    </label>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={subscript}
                        onChange={(e) => {
                          setSubscript(e.target.checked);
                          if (e.target.checked) setSuperscript(false);
                        }}
                      />
                      <span>Subscript</span>
                    </label>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={smallCaps}
                        onChange={(e) => {
                          setSmallCaps(e.target.checked);
                          if (e.target.checked) setAllCaps(false);
                        }}
                      />
                      <span>Small caps</span>
                    </label>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={allCaps}
                        onChange={(e) => {
                          setAllCaps(e.target.checked);
                          if (e.target.checked) setSmallCaps(false);
                        }}
                      />
                      <span>All caps</span>
                    </label>
                  </div>
                </div>

                {/* Preview Box */}
                <div className="border border-slate-300 rounded p-2.5 bg-slate-50 text-center">
                  <div className="text-[10px] text-slate-500 mb-1 text-left font-semibold">Preview</div>
                  <div
                    style={{
                      fontFamily,
                      fontSize: `${fontSize}pt`,
                      color: fontColor,
                      fontWeight: fontStyle.includes('bold') ? 'bold' : 'normal',
                      fontStyle: fontStyle.includes('italic') ? 'italic' : 'normal',
                      textDecoration: underlineStyle !== 'none' ? 'underline' : 'none',
                      textDecorationStyle: (underlineStyle !== 'none' ? underlineStyle : undefined) as any,
                      textDecorationColor: underlineColor,
                    }}
                    className="h-10 flex items-center justify-center overflow-hidden"
                  >
                    Sample Typography Preview
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-4 py-2">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-700">Scale:</label>
                  <select
                    value={scale}
                    onChange={(e) => setScale(e.target.value)}
                    className="w-32 border border-slate-300 rounded p-1 bg-white"
                  >
                    <option value="200%">200%</option>
                    <option value="150%">150%</option>
                    <option value="100%">100%</option>
                    <option value="90%">90%</option>
                    <option value="80%">80%</option>
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-700">Spacing:</label>
                  <select
                    value={spacing}
                    onChange={(e) => setSpacing(e.target.value)}
                    className="w-32 border border-slate-300 rounded p-1 bg-white"
                  >
                    <option value="normal">Normal</option>
                    <option value="expanded">Expanded</option>
                    <option value="condensed">Condensed</option>
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-700">Kerning for fonts:</label>
                  <div className="flex items-center space-x-1">
                    <input type="checkbox" defaultChecked />
                    <span className="text-slate-600">12 pt and above</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-2 px-4 py-2.5 bg-[#f0f0f0] border-t border-slate-300">
            <button
              onClick={handleApply}
              className="px-4 py-1.5 bg-[#185abd] hover:bg-[#104a9b] text-white font-medium rounded shadow-sm text-xs"
            >
              OK
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 rounded text-xs"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </OverlayPortal>
  );
};
