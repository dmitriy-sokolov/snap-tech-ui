import { popoverAnchorName, wirePopoverPointer } from './popover-anchor.util';

describe('popoverAnchorName', () => {
  it('returns a stable css anchor name for a panel id', () => {
    expect(popoverAnchorName('field-1-error')).toBe('--st-popover-field-1-error');
  });
});

describe('wirePopoverPointer', () => {
  it('opens the panel on trigger pointerenter when popover API is available', () => {
    const panel = document.createElement('div');
    panel.id = 'panel';
    panel.setAttribute('popover', 'auto');
    panel.hidePopover = vi.fn();
    panel.showPopover = vi.fn();
    document.body.append(panel);

    const trigger = document.createElement('button');
    document.body.append(trigger);

    const cleanup = wirePopoverPointer(panel, trigger);
    trigger.dispatchEvent(new Event('pointerenter'));

    expect(panel.showPopover).toHaveBeenCalled();
    cleanup();
    panel.remove();
    trigger.remove();
  });
});
