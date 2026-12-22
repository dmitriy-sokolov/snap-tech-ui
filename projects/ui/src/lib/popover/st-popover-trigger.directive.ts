import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  HostBinding,
  inject,
  input,
} from '@angular/core';

import { popoverAnchorName, wirePopoverPointer } from './popover-anchor.util';

@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: 'button[st-popover-panel-id]',
})
export class StPopoverTrigger {
  public readonly stPopoverPanelId = input.required<string>({ alias: 'st-popover-panel-id' });

  private readonly host = inject(ElementRef<HTMLButtonElement>);
  private readonly destroyRef = inject(DestroyRef);

  @HostBinding('style.anchor-name')
  protected get anchorName(): string {
    return popoverAnchorName(this.stPopoverPanelId());
  }

  constructor() {
    afterNextRender(() => {
      const panelId = this.stPopoverPanelId();
      const panel = document.getElementById(panelId);
      if (panel?.hasAttribute('popover')) {
        const cleanup = wirePopoverPointer(panel, this.host.nativeElement);
        this.destroyRef.onDestroy(cleanup);
      }
    });
  }
}
