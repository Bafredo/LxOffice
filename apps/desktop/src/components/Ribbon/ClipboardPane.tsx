import React, { useSyncExternalStore } from 'react';
import { X } from 'lucide-react';
import { clipboardHistory, ClipboardEntry } from '../../commands/clipboard';
import { OverlayPortal, overlayLayers } from '../Overlay/Overlay';

interface ClipboardPaneProps {
  open: boolean;
  onClose: () => void;
  onPaste: (entry: ClipboardEntry) => void;
}

export const ClipboardPane: React.FC<ClipboardPaneProps> = ({ open, onClose, onPaste }) => {
  const entries = useSyncExternalStore(clipboardHistory.subscribe, clipboardHistory.getSnapshot);
  if (!open) return null;
  return <OverlayPortal>
    <aside aria-label="Clipboard history" className="fixed right-0 top-9 bottom-6 w-[min(320px,90vw)] border-l border-slate-300 bg-white shadow-2xl flex flex-col" style={{ zIndex: overlayLayers.pane }}>
      <div className="flex items-center justify-between border-b border-slate-200 p-3"><h2 className="font-semibold text-sm">Clipboard</h2><button onClick={onClose} aria-label="Close Clipboard pane" className="rounded p-1 hover:bg-slate-100"><X className="h-4 w-4" /></button></div>
      <p className="px-3 py-2 text-xs text-slate-500">Items copied in LxOffice during this session. Select one to paste it.</p>
      <div className="flex-1 overflow-y-auto px-2">
        {entries.length === 0 && <p className="p-3 text-xs text-slate-500">No copied items yet.</p>}
        {entries.map((entry) => <button key={entry.id} onClick={() => onPaste(entry)} title="Paste this item" className="mb-1 block w-full rounded border border-slate-200 p-2 text-left text-xs hover:bg-[#eaf2fc]"><span className="line-clamp-3 whitespace-pre-wrap">{entry.text || '[Formatted content]'}</span></button>)}
      </div>
      <div className="border-t border-slate-200 p-3"><button onClick={clipboardHistory.clear} disabled={!entries.length} className="rounded border border-slate-300 px-3 py-1.5 text-xs hover:bg-slate-50 disabled:opacity-40">Clear All</button></div>
    </aside>
  </OverlayPortal>;
};
