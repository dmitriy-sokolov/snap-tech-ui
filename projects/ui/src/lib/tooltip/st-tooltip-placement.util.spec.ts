import {
  anchorRect,
  fitsViewport,
  pickTooltipPlacement,
  TOOLTIP_PLACEMENT_PRIORITY,
  tooltipRectFor,
} from './st-tooltip-placement.util';

describe('st-tooltip-placement', () => {
  const viewport = { width: 400, height: 300 };
  const anchor = { top: 10, left: 350, right: 380, bottom: 40 };
  const tip = { width: 120, height: 32 };

  it('prefers below-end when it fits', () => {
    const { placement, rect } = pickTooltipPlacement(
      anchor,
      tip.width,
      tip.height,
      viewport,
      TOOLTIP_PLACEMENT_PRIORITY
    );

    expect(placement).toEqual({ vertical: 'below', horizontal: 'end' });
    expect(rect.right).toBe(anchor.right);
    expect(rect.top).toBe(anchor.bottom + 6);
    expect(fitsViewport(rect, viewport)).toBe(true);
  });

  it('clamps into the viewport when no placement fits cleanly', () => {
    const tightAnchor = { top: 10, left: 393, right: 397, bottom: 40 };
    const belowEnd = tooltipRectFor(tightAnchor, tip.width, tip.height, {
      vertical: 'below',
      horizontal: 'end',
    });
    expect(fitsViewport(belowEnd, viewport)).toBe(false);

    const { rect } = pickTooltipPlacement(
      tightAnchor,
      tip.width,
      tip.height,
      viewport,
      TOOLTIP_PLACEMENT_PRIORITY
    );
    expect(fitsViewport(rect, viewport)).toBe(true);
    expect(rect.right).toBeLessThanOrEqual(viewport.width - 8);
  });

  it('reads anchor box from an element', () => {
    const element = document.createElement('button');
    element.getBoundingClientRect = () =>
      ({
        top: 1,
        left: 2,
        right: 3,
        bottom: 4,
        width: 1,
        height: 3,
      }) as DOMRect;

    expect(anchorRect(element)).toEqual({ top: 1, left: 2, right: 3, bottom: 4 });
  });
});
