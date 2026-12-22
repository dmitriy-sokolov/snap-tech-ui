import { Directive, ElementRef, inject, signal } from '@angular/core';

/**
 * Open/closed state of a dropdown field plus its dismissal: a pointer press outside the host,
 * focus leaving the host and Escape close it. The list panel lives inside the host element
 * (it only moves to the top layer visually), so clicks on it count as inside.
 * Use as a host directive of a field component.
 */
@Directive({
  host: {
    '(document:pointerdown)': 'dismissOutside($event)',
    '(focusout)': 'dismissOnFocusLeave($event)',
    '(keydown.escape)': 'dismissOnEscape($event)',
  },
})
export class StDropdown {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  public readonly open = signal(false);

  public show(): void {
    this.open.set(true);
  }

  public hide(): void {
    this.open.set(false);
  }

  protected dismissOutside(event: Event): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.hide();
    }
  }

  protected dismissOnFocusLeave(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (this.open() && !(next instanceof Node && this.host.nativeElement.contains(next))) {
      this.hide();
    }
  }

  protected dismissOnEscape(event: Event): void {
    if (this.open()) {
      // Also keeps a surrounding dialog from closing together with the list.
      event.preventDefault();
      this.hide();
    }
  }
}
