import React, { useState } from 'react';
import { X, Calendar } from 'lucide-react';
import { OverlayPortal, overlayLayers } from '../Overlay/Overlay';

interface DateTimeDialogProps {
  open: boolean;
  onClose: () => void;
  onInsert: (formatted: string) => void;
}

export const DateTimeDialog: React.FC<DateTimeDialogProps> = ({ open, onClose, onInsert }) => {
  const now = new Date();

  const formats: { id: string; label: string; value: string }[] = [
    {
      id: 'short-date',
      label: 'Short Date',
      value: now.toLocaleDateString('en-US'),
    },
    {
      id: 'long-date',
      label: 'Long Date',
      value: now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    },
    {
      id: 'month-day-year',
      label: 'Month Day, Year',
      value: now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    },
    {
      id: 'iso-date',
      label: 'ISO Date',
      value: now.toISOString().split('T')[0],
    },
    {
      id: 'day-month-year',
      label: 'Day Month Year',
      value: `${now.getDate()} ${now.toLocaleDateString('en-US', { month: 'long' })} ${now.getFullYear()}`,
    },
    {
      id: 'short-time',
      label: 'Time (12-hour)',
      value: now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    },
    {
      id: 'full-time',
      label: 'Time with Seconds (12-hour)',
      value: now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' }),
    },
    {
      id: 'military-time',
      label: '24-hour Time',
      value: now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    },
    {
      id: 'datetime-combined',
      label: 'Date and Time',
      value: `${now.toLocaleDateString('en-US')} ${now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`,
    },
  ];

  const [selectedFormat, setSelectedFormat] = useState(formats[0].value);

  if (!open) return null;

  const handleApply = () => {
    onInsert(selectedFormat);
    onClose();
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
              <Calendar className="w-4 h-4 text-[#185abd]" />
              <span>Date and Time</span>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-4">
            <div>
              <label className="block text-slate-700 font-semibold mb-1.5">
                Available formats:
              </label>
              <div className="border border-slate-300 rounded bg-white h-48 overflow-y-auto divide-y divide-slate-100">
                {formats.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedFormat(f.value)}
                    className={`w-full text-left px-3 py-1.5 transition-colors flex justify-between items-center ${
                      selectedFormat === f.value
                        ? 'bg-[#eaf2fc] text-[#185abd] font-medium'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{f.value}</span>
                    <span className="text-[10px] text-slate-400">{f.label}</span>
                  </button>
                ))}
              </div>
            </div>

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
                onClick={handleApply}
                className="px-4 py-1.5 rounded bg-[#185abd] text-white hover:bg-[#104a9b] font-medium"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      </div>
    </OverlayPortal>
  );
};
