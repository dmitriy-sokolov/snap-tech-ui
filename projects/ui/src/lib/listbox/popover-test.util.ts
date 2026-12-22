/** jsdom has no Popover API: records the open state of `popover` elements in `data-popover-open`. */
export const installPopoverPolyfill = (): void => {
  const proto = HTMLElement.prototype as Partial<Record<'showPopover' | 'hidePopover', () => void>>;
  if (!proto.showPopover) {
    proto.showPopover = function showPopover(this: HTMLElement): void {
      this.dataset['popoverOpen'] = 'true';
    };
  }
  if (!proto.hidePopover) {
    proto.hidePopover = function hidePopover(this: HTMLElement): void {
      delete this.dataset['popoverOpen'];
    };
  }
};
