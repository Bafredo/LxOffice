import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Editor } from '@tiptap/react';
import { OverlayPortal, overlayLayers } from '../Overlay/Overlay';

interface SortDialogProps {
  open: boolean;
  onClose: () => void;
  editor: Editor | null;
}

export const SortDialog: React.FC<SortDialogProps> = ({ open, onClose, editor }) => {
  const [direction, setDirection] = useState<'asc' | 'desc'>('asc');
  const [sortType, setSortType] = useState<'text' | 'number'>('text');

  if (!open || !editor) return null;

  const handleApply = () => {
    const { from, to } = editor.state.selection;
    if (from === to) {
      onClose();
      return;
    }

    const selectedText = editor.state.doc.textBetween(from, to, '\n');
    const lines = selectedText.split('\n').filter((l) => l.trim() !== '');

    lines.sort((a, b) => {
      if (sortType === 'number') {
        const numA = parseFloat(a) || 0;
        const numB = parseFloat(b) || 0;
        return direction === 'asc' ? numA - numB : numB - numA;
      }
      return direction === 'asc'
        ? a.localeCompare(b)
        : b.localeCompare(a);
    });

    editor.chain().focus().insertContentAt({ from, to }, lines.join('\n')).run();
    onClose();
  };

  return (
    <OverlayPortal>
      <div
        className="fixed inset-0 flex items-center justify-center bg-black/40 p-4 select-none font-fluent text-xs"
        style={{ zIndex: overlayLayers.dialog }}
        onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <div className="w-full max-w-sm rounded bg-[#f0f0f0] border border-slate-300 shadow-2xl overflow-hidden flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-3 py-1.5 bg-[#185abd] text-white">
            <span className="font-semibold text-xs">Sort Text</span>
            <button onClick={onClose} className="p-0.5 hover:bg-white/20 rounded">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 bg-white space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-slate-700 font-medium">Sort by:</label>
              <select className="w-40 border border-slate-300 rounded p-1 bg-white outline-none" defaultValue="paragraphs">
                <option value="paragraphs">Paragraphs</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-slate-700 font-medium">Type:</label>
              <select
                value={sortType}
                onChange={(e) => setSortType(e.target.value as any)}
                className="w-40 border border-slate-300 rounded p-1 bg-white outline-none"
              >
                <option value="text">Text</option>
                <option value="number">Number</option>
              </select>
            </div>

            <div className="border-t pt-3 flex items-center justify-around">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="direction"
                  checked={direction === 'asc'}
                  onChange={() => setDirection('asc')}
                />
                <span>Ascending</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="direction"
                  checked={direction === 'desc'}
                  onChange={() => setDirection('desc')}
                />
                <span>Descending</span>
              </label>
            </div>
          </div>

          {/* Footer */}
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
