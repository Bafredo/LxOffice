import React, { useEffect } from 'react';
import { AlertCircle, Save, Trash2, X } from 'lucide-react';
import { OverlayPortal, overlayLayers } from '../Overlay/Overlay';

interface UnsavedChangesDialogProps {
  isOpen: boolean;
  documentTitle: string;
  onSave: () => void | Promise<void>;
  onDontSave: () => void;
  onCancel: () => void;
  saving?: boolean;
}

export const UnsavedChangesDialog: React.FC<UnsavedChangesDialogProps> = ({
  isOpen,
  documentTitle,
  onSave,
  onDontSave,
  onCancel,
  saving = false,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        void onSave();
      } else if (e.key.toLowerCase() === 'd' || e.key.toLowerCase() === 'n') {
        // D: Don't save / N: No (standard Office accelerator)
        e.preventDefault();
        onDontSave();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onSave, onDontSave, onCancel]);

  if (!isOpen) return null;

  return (
    <OverlayPortal>
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4 animate-in fade-in duration-150"
        style={{ zIndex: overlayLayers.alert }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="unsaved-dialog-title"
          className="bg-white rounded-lg shadow-2xl border border-slate-300 w-full max-w-md overflow-hidden transform transition-all select-none"
        >
          {/* Header */}
          <div className="bg-[#f3f2f1] border-b border-slate-200 px-5 py-3 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#185abd]" />
              <h2 id="unsaved-dialog-title" className="text-xs font-semibold text-slate-700 tracking-wide">
                LxOffice Word
              </h2>
            </div>
            <button
              onClick={onCancel}
              className="text-slate-400 hover:text-slate-700 p-1 rounded hover:bg-slate-200/60 transition-colors"
              title="Close (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 flex items-start space-x-4">
            <div className="w-10 h-10 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5 text-amber-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-slate-800 leading-snug break-words">
                Do you want to save changes to &ldquo;{documentTitle}&rdquo;?
              </h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                If you choose not to save, your recent additions and modifications will be permanently discarded.
              </p>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="bg-[#faf9f8] border-t border-slate-200 px-5 py-3 flex items-center justify-end space-x-2">
            <button
              onClick={() => void onSave()}
              disabled={saving}
              className="px-4 py-1.5 bg-[#185abd] hover:bg-[#12458a] text-white text-xs font-semibold rounded shadow-sm disabled:opacity-50 transition-colors flex items-center space-x-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save'}</span>
            </button>

            <button
              onClick={onDontSave}
              disabled={saving}
              className="px-4 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-medium rounded transition-colors flex items-center space-x-1.5"
            >
              <Trash2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Don&apos;t Save</span>
            </button>

            <button
              onClick={onCancel}
              disabled={saving}
              className="px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs font-medium rounded transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </OverlayPortal>
  );
};
