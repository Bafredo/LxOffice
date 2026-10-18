import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Editor } from '@tiptap/react';
import { OverlayPortal, overlayLayers } from '../Overlay/Overlay';

interface ParagraphDialogProps {
  open: boolean;
  onClose: () => void;
  editor: Editor | null;
}

export const ParagraphDialog: React.FC<ParagraphDialogProps> = ({ open, onClose, editor }) => {
  const [alignment, setAlignment] = useState<'left' | 'center' | 'right' | 'justify'>('left');
  const [leftIndent, setLeftIndent] = useState('0 cm');
  const [rightIndent, setRightIndent] = useState('0 cm');
  const [specialIndent, setSpecialIndent] = useState<'none' | 'first-line' | 'hanging'>('none');
  const [specialAmount, setSpecialAmount] = useState('1.27 cm');
  const [spacingBefore, setSpacingBefore] = useState('0 pt');
  const [spacingAfter, setSpacingAfter] = useState('8 pt');
  const [lineSpacing, setLineSpacing] = useState('1.15');

  if (!open || !editor) return null;

  const handleApply = () => {
    let chain = editor.chain().focus();

    // Alignment
    if (alignment) {
      chain = chain.setTextAlign(alignment);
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
            <span className="font-semibold text-xs">Paragraph</span>
            <button onClick={onClose} className="p-0.5 hover:bg-white/20 rounded">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-4 bg-white space-y-4">
            {/* General */}
            <div>
              <div className="font-semibold text-slate-800 border-b pb-1 mb-2">General</div>
              <div className="flex items-center justify-between max-w-xs">
                <label className="text-slate-700">Alignment:</label>
                <select
                  value={alignment}
                  onChange={(e) => setAlignment(e.target.value as any)}
                  className="w-36 border border-slate-300 rounded p-1 bg-white outline-none"
                >
                  <option value="left">Left</option>
                  <option value="center">Centered</option>
                  <option value="right">Right</option>
                  <option value="justify">Justified</option>
                </select>
              </div>
            </div>

            {/* Indentation */}
            <div>
              <div className="font-semibold text-slate-800 border-b pb-1 mb-2">Indentation</div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-slate-700">Left:</label>
                    <input
                      type="text"
                      value={leftIndent}
                      onChange={(e) => setLeftIndent(e.target.value)}
                      className="w-24 border border-slate-300 rounded p-1 text-center"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-slate-700">Right:</label>
                    <input
                      type="text"
                      value={rightIndent}
                      onChange={(e) => setRightIndent(e.target.value)}
                      className="w-24 border border-slate-300 rounded p-1 text-center"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-slate-700">Special:</label>
                    <select
                      value={specialIndent}
                      onChange={(e) => setSpecialIndent(e.target.value as any)}
                      className="w-28 border border-slate-300 rounded p-1 bg-white"
                    >
                      <option value="none">(none)</option>
                      <option value="first-line">First line</option>
                      <option value="hanging">Hanging</option>
                    </select>
                  </div>
                  {specialIndent !== 'none' && (
                    <div className="flex items-center justify-between">
                      <label className="text-slate-700">By:</label>
                      <input
                        type="text"
                        value={specialAmount}
                        onChange={(e) => setSpecialAmount(e.target.value)}
                        className="w-24 border border-slate-300 rounded p-1 text-center"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Spacing */}
            <div>
              <div className="font-semibold text-slate-800 border-b pb-1 mb-2">Spacing</div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-slate-700">Before:</label>
                    <input
                      type="text"
                      value={spacingBefore}
                      onChange={(e) => setSpacingBefore(e.target.value)}
                      className="w-24 border border-slate-300 rounded p-1 text-center"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-slate-700">After:</label>
                    <input
                      type="text"
                      value={spacingAfter}
                      onChange={(e) => setSpacingAfter(e.target.value)}
                      className="w-24 border border-slate-300 rounded p-1 text-center"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-slate-700">Line spacing:</label>
                    <select
                      value={lineSpacing}
                      onChange={(e) => setLineSpacing(e.target.value)}
                      className="w-28 border border-slate-300 rounded p-1 bg-white"
                    >
                      <option value="1.0">Single</option>
                      <option value="1.15">1.15 lines</option>
                      <option value="1.5">1.5 lines</option>
                      <option value="2.0">Double</option>
                      <option value="multiple">Multiple</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="border border-slate-300 rounded p-3 bg-slate-50">
              <div className="text-[10px] text-slate-500 mb-1 font-semibold">Preview</div>
              <p
                style={{ textAlign: alignment }}
                className="text-xs text-slate-700 bg-white p-2 border border-slate-200 rounded"
              >
                Sample paragraph showing live preview of text alignment, paragraph margins, and line spacing settings.
              </p>
            </div>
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
