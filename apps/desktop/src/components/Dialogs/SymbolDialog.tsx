import React, { useState } from 'react';
import { X } from 'lucide-react';
import { OverlayPortal, overlayLayers } from '../Overlay/Overlay';

interface SymbolDialogProps {
  open: boolean;
  onClose: () => void;
  onInsert: (char: string) => void;
}

const symbolCategories: { id: string; label: string; chars: string[] }[] = [
  {
    id: 'common',
    label: 'Common & Currency',
    chars: ['©', '®', '™', '€', '£', '¥', '¢', '$', '₹', '₽', '₩', '§', '¶', '°', '‰', '№'],
  },
  {
    id: 'math',
    label: 'Mathematical Operators',
    chars: ['±', '×', '÷', '=', '≠', '≈', '≤', '≥', '∞', '√', '∑', '∏', 'π', 'µ', '∂', '∫', '¬', '∧', '∨', '∩', '∪', '∈', '∉', '⊂', '⊆'],
  },
  {
    id: 'arrows',
    label: 'Arrows',
    chars: ['←', '↑', '→', '↓', '↔', '↕', '↖', '↗', '↘', '↙', '⇐', '⇑', '⇒', '⇓', '⇔', '➔', '➜'],
  },
  {
    id: 'greek',
    label: 'Greek Letters',
    chars: ['α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ', 'ι', 'κ', 'λ', 'μ', 'ν', 'ξ', 'π', 'ρ', 'σ', 'τ', 'υ', 'φ', 'χ', 'ψ', 'ω', 'Γ', 'Δ', 'Θ', 'Λ', 'Ξ', 'Π', 'Σ', 'Φ', 'Ψ', 'Ω'],
  },
  {
    id: 'typography',
    label: 'Punctuation & Typography',
    chars: ['“', '”', '‘', '’', '«', '»', '‹', '›', '–', '—', '…', '•', '·', '†', '‡', '§', '¶', '¡', '¿'],
  },
  {
    id: 'shapes',
    label: 'Geometric Shapes & Symbols',
    chars: ['■', '□', '▲', '△', '▼', '▽', '◆', '◇', '●', '○', '★', '☆', '✓', '✗', '❤', '☀', '☁', '☂', '☕', '⚡'],
  },
];

export const SymbolDialog: React.FC<SymbolDialogProps> = ({ open, onClose, onInsert }) => {
  const [selectedCat, setSelectedCat] = useState('common');
  const [selectedChar, setSelectedChar] = useState('©');

  if (!open) return null;

  const currentChars = symbolCategories.find((c) => c.id === selectedCat)?.chars || [];

  const handleInsert = () => {
    onInsert(selectedChar);
    onClose();
  };

  const codePoint = selectedChar.codePointAt(0);
  const unicodeHex = codePoint ? 'U+' + codePoint.toString(16).toUpperCase().padStart(4, '0') : '';

  return (
    <OverlayPortal>
      <div
        className="fixed inset-0 flex items-center justify-center bg-black/40 p-4"
        style={{ zIndex: overlayLayers.dialog }}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          className="w-full max-w-lg rounded-lg bg-white shadow-2xl border border-slate-200 outline-none overflow-hidden text-xs"
        >
          {/* Title Bar */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200">
            <span className="font-medium text-slate-800">Symbol</span>
            <button
              onClick={onClose}
              className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-4">
            {/* Category Selector */}
            <div className="flex items-center space-x-2">
              <label htmlFor="subset-select" className="text-slate-600">Subset:</label>
              <select
                id="subset-select"
                value={selectedCat}
                onChange={(e) => {
                  setSelectedCat(e.target.value);
                  const first = symbolCategories.find((c) => c.id === e.target.value)?.chars[0];
                  if (first) setSelectedChar(first);
                }}
                className="h-7 px-2 border border-slate-300 rounded focus:border-[#185abd] outline-none bg-white text-xs"
              >
                {symbolCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Grid of symbols */}
            <div className="border border-slate-300 rounded p-2 bg-white grid grid-cols-10 gap-1.5 h-44 overflow-y-auto">
              {currentChars.map((char) => (
                <button
                  key={char}
                  type="button"
                  onClick={() => setSelectedChar(char)}
                  onDoubleClick={() => {
                    setSelectedChar(char);
                    onInsert(char);
                    onClose();
                  }}
                  className={`h-9 flex items-center justify-center text-base rounded border transition-colors ${
                    selectedChar === char
                      ? 'bg-[#c7e0f4] border-[#185abd] text-[#185abd] font-bold'
                      : 'border-slate-200 hover:bg-slate-100 text-slate-800'
                  }`}
                >
                  {char}
                </button>
              ))}
            </div>

            {/* Character Info */}
            <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded border border-slate-200">
              <div className="flex items-center space-x-3">
                <span className="text-2xl font-medium w-8 text-center text-slate-900">{selectedChar}</span>
                <span className="text-slate-600 font-mono text-[11px]">{unicodeHex}</span>
              </div>
              <span className="text-slate-500 text-[11px]">Unicode (hex)</span>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleInsert}
                className="px-4 py-1.5 rounded bg-[#185abd] text-white hover:bg-[#104a9b] font-medium"
              >
                Insert
              </button>
            </div>
          </div>
        </div>
      </div>
    </OverlayPortal>
  );
};
