import React, { useState, useEffect } from 'react';
import { X, Link2 } from 'lucide-react';
import { OverlayPortal, overlayLayers } from '../Overlay/Overlay';

interface LinkDialogProps {
  open: boolean;
  onClose: () => void;
  selectedText: string;
  currentHref?: string;
  onInsert: (text: string, href: string) => void;
  onRemove?: () => void;
}

export const LinkDialog: React.FC<LinkDialogProps> = ({
  open,
  onClose,
  selectedText,
  currentHref = '',
  onInsert,
  onRemove,
}) => {
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');

  useEffect(() => {
    if (open) {
      setText(selectedText);
      setUrl(currentHref || 'https://');
    }
  }, [open, selectedText, currentHref]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onInsert(text.trim() || url.trim(), url.trim());
      onClose();
    }
  };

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
          className="w-full max-w-md rounded-lg bg-white shadow-2xl border border-slate-200 outline-none overflow-hidden text-xs"
        >
          {/* Title Bar */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200">
            <div className="flex items-center space-x-2 font-medium text-slate-800">
              <Link2 className="w-4 h-4 text-[#185abd]" />
              <span>Insert Hyperlink</span>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-4 space-y-3">
            <div>
              <label htmlFor="link-text" className="block text-slate-700 font-semibold mb-1">
                Text to display:
              </label>
              <input
                id="link-text"
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Display text"
                className="w-full h-7 px-2 border border-slate-300 rounded focus:border-[#185abd] outline-none"
              />
            </div>

            <div>
              <label htmlFor="link-url" className="block text-slate-700 font-semibold mb-1">
                Address:
              </label>
              <input
                id="link-url"
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full h-7 px-2 border border-slate-300 rounded focus:border-[#185abd] outline-none"
                autoFocus
              />
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-100">
              {currentHref && onRemove ? (
                <button
                  type="button"
                  onClick={() => {
                    onRemove();
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded text-red-600 hover:bg-red-50 text-xs"
                >
                  Remove Link
                </button>
              ) : <div />}

              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-1.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!url.trim()}
                  className="px-4 py-1.5 rounded bg-[#185abd] text-white hover:bg-[#104a9b] font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  OK
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </OverlayPortal>
  );
};
