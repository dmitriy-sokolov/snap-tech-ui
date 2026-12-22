import {
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';

import { StPanel } from '../panel/st-panel.component';

/**
 * Modal dialog on the native `<dialog>` (`showModal`): top layer, focus trap and Esc come from the platform.
 * The caller owns the `open` flag; `closed` fires whenever the dialog closes (Esc, backdrop, or `open=false`).
 *
 * Content: default slot is the body, `[stDialogActions]` is the footer with buttons.
 */
@Component({
  selector: 'st-dialog',
  imports: [StPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './st-dialog.component.html',
})
export class StDialog {
  public readonly open = input(false);
  public readonly title = input<string | null>(null);
  public readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const element = this.dialog().nativeElement;

      if (this.open()) {
        if (!element.open) {
          element.showModal();
        }
      } else if (element.open) {
        element.close();
      }
    });
  }

  /**
   * Closes the native dialog right away (not on the next change detection), so the browser returns focus
   * to the element that opened it even if the host removes the dialog immediately afterwards.
   */
  public close(): void {
    this.dialog().nativeElement.close();
  }

  /** Clicks on the backdrop land on the `<dialog>` itself (the surface fills the rest). */
  protected onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) {
      this.close();
    }
  }
}
