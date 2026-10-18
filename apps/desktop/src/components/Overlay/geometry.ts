export interface PopoverPlacementInput {
  trigger: { left: number; right: number; top: number; bottom: number };
  width: number;
  height: number;
  viewportWidth: number;
  viewportHeight: number;
  align: 'start' | 'end';
}

export const placePopover = ({ trigger, width, height, viewportWidth, viewportHeight, align }: PopoverPlacementInput) => {
  const gap = 4;
  const edge = 8;
  const below = viewportHeight - trigger.bottom - gap - edge;
  const above = trigger.top - gap - edge;
  const showAbove = below < Math.min(height, 280) && above > below;
  const maxHeight = Math.max(120, showAbove ? above : below);
  const top = showAbove
    ? Math.max(edge, trigger.top - gap - Math.min(height, maxHeight))
    : Math.min(viewportHeight - edge, trigger.bottom + gap);
  const preferredLeft = align === 'end' ? trigger.right - width : trigger.left;
  const left = Math.max(edge, Math.min(preferredLeft, viewportWidth - width - edge));
  return { left, top, maxHeight };
};
