import React, { useState } from 'react';
import { X, Table as TableIcon } from 'lucide-react';
import { OverlayPortal, overlayLayers } from '../Overlay/Overlay';

interface InsertTableDialogProps {
  open: boolean;
  onClose: () => void;
  onInsert: (rows: number, cols: number, withHeader: boolean) => void;
}

export const InsertTableDialog: React.FC<InsertTableDialogProps> = ({ open, onClose, onInsert }) => {
  const [cols, setCols] = useState(5);
  const [rows, setRows] = useState(2);
  const [withHeader, setWithHeader] = useState(true);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cols > 0 && rows > 0) {
      onInsert(rows, cols, withHeader);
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
          className="w-full max-w-sm rounded-lg bg-white shadow-2xl border border-slate-200 outline-none overflow-hidden text-xs"
        >
          {/* Title Bar */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200">
            <div className="flex items-center space-x-2 font-medium text-slate-800">
              <TableIcon className="w-4 h-4 text-[#185abd]" />
              <span>Insert Table</span>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-4 space-y-4">
            <div className="space-y-3">
              <div className="font-semibold text-slate-700">Table size</div>
              <div className="grid grid-cols-2 gap-3 items-center">
                <label htmlFor="num-cols" className="text-slate-600">Number of columns:</label>
                <input
                  id="num-cols"
                  type="number"
                  min={1}
                  max={63}
                  value={cols}
                  onChange={(e) => setCols(Math.max(1, Math.min(63, Number(e.target.value) || 1)))}
                  className="w-full h-7 px-2 border border-slate-300 rounded focus:border-[#185abd] outline-none"
                />

                <label htmlFor="num-rows" className="text-slate-600">Number of rows:</label>
                <input
                  id="num-rows"
                  type="number"
                  min={1}
                  max={1000}
                  value={rows}
                  onChange={(e) => setRows(Math.max(1, Math.min(1000, Number(e.target.value) || 1)))}
                  className="w-full h-7 px-2 border border-slate-300 rounded focus:border-[#185abd] outline-none"
                />
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3">
              <div className="font-semibold text-slate-700">Header options</div>
              <label className="flex items-center space-x-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={withHeader}
                  onChange={(e) => setWithHeader(e.target.checked)}
                  className="rounded border-slate-300 text-[#185abd] focus:ring-0"
                />
                <span>Include header row</span>
              </label>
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
                type="submit"
                className="px-4 py-1.5 rounded bg-[#185abd] text-white hover:bg-[#104a9b] font-medium"
              >
                OK
              </button>
            </div>
          </form>
        </div>
      </div>
    </OverlayPortal>
  );
};
