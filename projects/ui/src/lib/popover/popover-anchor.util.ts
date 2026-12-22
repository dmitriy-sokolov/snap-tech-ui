export const popoverAnchorName = (panelId: string): string => `--st-popover-${panelId}`;

const CLOSE_DELAY_MS = 80;

/** Hover/focus open for a native `popover` panel anchored to a trigger button. */
export const wirePopoverPointer = (panel: HTMLElement, trigger: HTMLElement): (() => void) => {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const cancelClose = (): void => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };

  const scheduleClose = (): void => {
    cancelClose();
    timer = setTimeout(() => {
      if (panel.matches(':popover-open') || panel.hasAttribute('data-popover-open')) {
        panel.hidePopover();
      }
    }, CLOSE_DELAY_MS);
  };

  const open = (): void => {
    cancelClose();
    if (!(panel.matches(':popover-open') || panel.hasAttribute('data-popover-open'))) {
      panel.showPopover();
    }
  };

  const onTriggerPointerEnter = (): void => open();
  const onTriggerPointerLeave = (): void => scheduleClose();
  const onPanelPointerEnter = (): void => cancelClose();
  const onPanelPointerLeave = (): void => scheduleClose();
  const onTriggerFocusIn = (): void => open();
  const onTriggerFocusOut = (event: FocusEvent): void => {
    const related = event.relatedTarget;
    const focusMovedIntoPanel = related instanceof Node && panel.contains(related);
    if (!focusMovedIntoPanel) {
      scheduleClose();
    }
  };

  trigger.addEventListener('pointerenter', onTriggerPointerEnter);
  trigger.addEventListener('pointerleave', onTriggerPointerLeave);
  trigger.addEventListener('focusin', onTriggerFocusIn);
  trigger.addEventListener('focusout', onTriggerFocusOut);
  panel.addEventListener('pointerenter', onPanelPointerEnter);
  panel.addEventListener('pointerleave', onPanelPointerLeave);

  return () => {
    cancelClose();
    trigger.removeEventListener('pointerenter', onTriggerPointerEnter);
    trigger.removeEventListener('pointerleave', onTriggerPointerLeave);
    trigger.removeEventListener('focusin', onTriggerFocusIn);
    trigger.removeEventListener('focusout', onTriggerFocusOut);
    panel.removeEventListener('pointerenter', onPanelPointerEnter);
    panel.removeEventListener('pointerleave', onPanelPointerLeave);
  };
};
