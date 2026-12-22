const GAP_PX = 6;
const VIEWPORT_MARGIN_PX = 8;

export type TooltipVertical = 'below' | 'above';
export type TooltipHorizontal = 'end' | 'center' | 'start';

export interface TooltipPlacement {
  vertical: TooltipVertical;
  horizontal: TooltipHorizontal;
}

/** Clockwise from below-right: bottom-end → bottom-center → bottom-start → top-end → … */
export const TOOLTIP_PLACEMENT_PRIORITY: readonly TooltipPlacement[] = [
  { vertical: 'below', horizontal: 'end' },
  { vertical: 'below', horizontal: 'center' },
  { vertical: 'below', horizontal: 'start' },
  { vertical: 'above', horizontal: 'end' },
  { vertical: 'above', horizontal: 'center' },
  { vertical: 'above', horizontal: 'start' },
];

export const TOOLTIP_PLACEMENT_ABOVE_FIRST: readonly TooltipPlacement[] = [
  { vertical: 'above', horizontal: 'end' },
  { vertical: 'above', horizontal: 'center' },
  { vertical: 'above', horizontal: 'start' },
  { vertical: 'below', horizontal: 'end' },
  { vertical: 'below', horizontal: 'center' },
  { vertical: 'below', horizontal: 'start' },
];

export interface AxisRect {
  top: number;
  left: number;
  right: number;
  bottom: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export const anchorRect = (element: HTMLElement): AxisRect => {
  const box = element.getBoundingClientRect();
  return { top: box.top, left: box.left, right: box.right, bottom: box.bottom };
};

export const tooltipRectFor = (
  anchor: AxisRect,
  tooltipWidth: number,
  tooltipHeight: number,
  placement: TooltipPlacement
): AxisRect => {
  let top: number;
  if (placement.vertical === 'below') {
    top = anchor.bottom + GAP_PX;
  } else {
    top = anchor.top - tooltipHeight - GAP_PX;
  }

  let left: number;
  if (placement.horizontal === 'end') {
    left = anchor.right - tooltipWidth;
  } else if (placement.horizontal === 'center') {
    left = anchor.left + ((anchor.right - anchor.left - tooltipWidth) / 2);
  } else {
    left = anchor.left;
  }

  return {
    top,
    left,
    right: left + tooltipWidth,
    bottom: top + tooltipHeight,
  };
};

export const fitsViewport = (rect: AxisRect, viewport: ViewportSize): boolean =>
  rect.top >= VIEWPORT_MARGIN_PX
  && rect.left >= VIEWPORT_MARGIN_PX
  && rect.bottom <= viewport.height - VIEWPORT_MARGIN_PX
  && rect.right <= viewport.width - VIEWPORT_MARGIN_PX;

export const pickTooltipPlacement = (
  anchor: AxisRect,
  tooltipWidth: number,
  tooltipHeight: number,
  viewport: ViewportSize,
  priority: readonly TooltipPlacement[]
): { placement: TooltipPlacement; rect: AxisRect } => {
  let matched: { placement: TooltipPlacement; rect: AxisRect } | null = null;
  for (const placement of priority) {
    const rect = tooltipRectFor(anchor, tooltipWidth, tooltipHeight, placement);
    if (fitsViewport(rect, viewport)) {
      matched = { placement, rect };
      break;
    }
  }

  let result = matched;
  if (!result) {
    const fallback = priority[0];
    const rect = tooltipRectFor(anchor, tooltipWidth, tooltipHeight, fallback);
    result = {
      placement: fallback,
      rect: clampRect(rect, tooltipWidth, tooltipHeight, viewport),
    };
  }
  return result;
};

const clampRect = (
  rect: AxisRect,
  width: number,
  height: number,
  viewport: ViewportSize
): AxisRect => {
  const maxLeft = viewport.width - width - VIEWPORT_MARGIN_PX;
  const maxTop = viewport.height - height - VIEWPORT_MARGIN_PX;
  const left = Math.min(Math.max(VIEWPORT_MARGIN_PX, rect.left), maxLeft);
  const top = Math.min(Math.max(VIEWPORT_MARGIN_PX, rect.top), maxTop);
  return { left, top, right: left + width, bottom: top + height };
};

export const applyTooltipPosition = (panel: HTMLElement, rect: AxisRect): void => {
  panel.style.top = `${rect.top}px`;
  panel.style.left = `${rect.left}px`;
};
