import {
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  input,
  viewChild,
} from '@angular/core';

/** Anchored popover shell for date picker content (grid, bounds, time). Not part of public API. */
@Component({
  selector: 'st-date-popover-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './st-date-popover-panel.component.html',
})
export class StDatePopoverPanel {
  public readonly open = input(false);
  public readonly label = input.required<string>();
  public readonly anchorName = input.required<string>();
  public readonly panelId = input.required<string>();

  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');

  constructor() {
    effect(() => {
      const panel = this.panel().nativeElement;
      if (this.open()) {
        panel.showPopover();
      } else {
        panel.hidePopover();
      }
    });
  }

  protected keepFocus(event: MouseEvent): void {
    if (!(event.target instanceof HTMLInputElement)) {
      event.preventDefault();
    }
  }
}
