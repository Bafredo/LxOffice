import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { OverlayPortal, overlayLayers } from './Overlay';

export interface RibbonCommandInfo {
  id: string;
  label: string;
  group: string;
  description: string;
}

interface CommandInfoDialogProps {
  command: RibbonCommandInfo;
  tabName?: string;
  unavailableReason: string | null;
  canApply: boolean;
  onApply: (repeat: boolean) => void;
  onClose: () => void;
  returnFocusTo: HTMLElement | null;
}

export const CommandInfoDialog: React.FC<CommandInfoDialogProps> = ({ command, tabName = 'Home', unavailableReason, canApply, onApply, onClose, returnFocusTo }) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [repeat, setRepeat] = useState(false);
  useEffect(() => {
    dialogRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); onClose(); returnFocusTo?.focus(); }
      if (event.key !== 'Tab') return;
      const controls = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled])') || []);
      if (!controls.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose, returnFocusTo]);

  const close = () => { onClose(); returnFocusTo?.focus(); };
  return <OverlayPortal>
    <div className="fixed inset-0 flex items-center justify-center bg-black/35 p-4" style={{ zIndex: overlayLayers.dialog }} onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="home-command-title" className="w-full max-w-md rounded-lg bg-white p-5 shadow-2xl outline-none">
        <div className="flex items-start justify-between gap-4">
          <div><div className="text-xs font-medium text-[#185abd]">{tabName} · {command.group}</div><h2 id="home-command-title" className="mt-1 text-lg font-semibold text-slate-900">{command.label}</h2></div>
          <button onClick={close} aria-label="Close command details" className="rounded p-1 hover:bg-slate-100"><X className="h-4 w-4" /></button>
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-700">{command.description}</p>
        {command.id === 'format-painter' && canApply && <label className="mt-3 flex items-center gap-2 text-xs text-slate-700"><input type="checkbox" checked={repeat} onChange={(event) => setRepeat(event.target.checked)} />Keep active for multiple selections</label>}
        {unavailableReason && <p className="mt-3 rounded bg-amber-50 px-3 py-2 text-xs text-amber-900">{unavailableReason}</p>}
        {!canApply && !unavailableReason && <p className="mt-3 rounded bg-slate-50 px-3 py-2 text-xs text-slate-600">This command is planned for a later Home implementation step.</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={close} className="rounded border border-slate-300 px-4 py-1.5 text-sm hover:bg-slate-50">Close</button>
          {canApply && <button onClick={() => onApply(repeat)} disabled={!!unavailableReason} className="rounded bg-[#185abd] px-4 py-1.5 text-sm text-white hover:bg-[#104a9b] disabled:cursor-not-allowed disabled:opacity-50">Apply</button>}
        </div>
      </div>
    </div>
  </OverlayPortal>;
};
