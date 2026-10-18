import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { placePopover } from './geometry';

export const overlayLayers = {
  menu: 100,
  pane: 200,
  dialog: 300,
  alert: 400,
} as const;

const getOverlayRoot = () => {
  let root = document.getElementById('lxoffice-overlay-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'lxoffice-overlay-root';
    document.body.appendChild(root);
  }
  return root;
};

export const OverlayPortal: React.FC<{ children: React.ReactNode }> = ({ children }) =>
  createPortal(children, getOverlayRoot());

interface AnchoredPopoverProps {
  anchor: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  align?: 'start' | 'end';
  role?: 'menu' | 'dialog' | 'listbox';
  minWidth?: number;
}

export const AnchoredPopover: React.FC<AnchoredPopoverProps> = ({
  anchor, open, onClose, children, className = '', align = 'start', role = 'menu', minWidth = 0,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ left: -10000, top: -10000, maxHeight: 300, ready: false });

  useLayoutEffect(() => {
    if (!open || !anchor) return;
    const update = () => {
      const panel = panelRef.current;
      if (!panel) return;
      const placement = placePopover({
        trigger: anchor.getBoundingClientRect(), width: Math.max(panel.offsetWidth, minWidth),
        height: panel.offsetHeight, viewportWidth: window.innerWidth, viewportHeight: window.innerHeight, align,
      });
      setPosition({ ...placement, ready: true });
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    const observer = new ResizeObserver(update);
    observer.observe(anchor);
    if (panelRef.current) observer.observe(panelRef.current);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      observer.disconnect();
    };
  }, [anchor, align, minWidth, open]);

  useEffect(() => {
    if (!open || !anchor) return;
    const pointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!panelRef.current?.contains(target) && !anchor.contains(target)) onClose();
    };
    const keyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        anchor.focus();
      }
    };
    document.addEventListener('pointerdown', pointerDown, true);
    document.addEventListener('keydown', keyDown, true);
    return () => {
      document.removeEventListener('pointerdown', pointerDown, true);
      document.removeEventListener('keydown', keyDown, true);
    };
  }, [anchor, onClose, open]);

  if (!open || !anchor) return null;
  return <OverlayPortal>
    <div
      ref={panelRef}
      role={role}
      style={{ position: 'fixed', left: position.left, top: position.top, maxHeight: position.maxHeight, zIndex: overlayLayers.menu, visibility: position.ready ? 'visible' : 'hidden' }}
      className={`overflow-y-auto bg-white border border-slate-300 shadow-xl rounded ${className}`}
    >
      {children}
    </div>
  </OverlayPortal>;
};
