import {
  afterNextRender,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  Renderer2,
} from '@angular/core';

import { wirePopoverPointer } from '../popover/popover-anchor.util';
import {
  anchorRect,
  applyTooltipPosition,
  pickTooltipPlacement,
  TOOLTIP_PLACEMENT_ABOVE_FIRST,
  TOOLTIP_PLACEMENT_PRIORITY,
} from './st-tooltip-placement.util';

let nextTooltipId = 0;

/**
 * Hover and keyboard-focus tooltip on a native `popover="hint"` panel in `document.body`.
 * Position: try placements in viewport order (below-end first, then clockwise).
 * Put the directive on a wrapper around a disabled control: disabled buttons do not receive pointer events.
 */
@Directive({
  selector: '[stTooltip]',
  host: {
    class: 'st-tooltip-host',
    '[attr.aria-describedby]': 'id',
  },
})
export class StTooltip {
  public readonly stTooltip = input.required<string>();
  /** Prefer opening above the host when there is room; otherwise the default below-first order applies. */
  public readonly stTooltipPlacement = input<'above' | 'below'>('below');

  protected readonly id = `st-tooltip-${++nextTooltipId}`;

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private readonly destroyRef = inject(DestroyRef);
  private panel: HTMLElement | null = null;
  private unwire: (() => void) | null = null;

  constructor() {
    afterNextRender(() => this.mount());
    effect(() => {
      this.syncText();
    });
    this.destroyRef.onDestroy(() => {
      this.unwire?.();
      this.panel?.remove();
    });
  }

  private mount(): void {
    const panel = this.renderer.createElement('div') as HTMLElement;
    panel.id = this.id;
    panel.className = 'st-tooltip';
    panel.setAttribute('popover', 'hint');
    panel.setAttribute('role', 'tooltip');
    panel.textContent = this.stTooltip();
    this.renderer.appendChild(document.body, panel);
    this.panel = panel;
    this.unwire = wirePopoverPointer(panel, this.host.nativeElement);
    panel.addEventListener('toggle', (event) => {
      if ((event).newState === 'open') {
        this.positionPanel();
      }
    });
    this.syncText();
  }

  private positionPanel(): void {
    const panel = this.panel;
    if (panel) {
      const priority =
        this.stTooltipPlacement() === 'above'
          ? TOOLTIP_PLACEMENT_ABOVE_FIRST
          : TOOLTIP_PLACEMENT_PRIORITY;

      const anchor = anchorRect(this.host.nativeElement);
      const width = panel.offsetWidth;
      const height = panel.offsetHeight;
      const viewport = { width: window.innerWidth, height: window.innerHeight };
      const { rect } = pickTooltipPlacement(anchor, width, height, viewport, priority);
      applyTooltipPosition(panel, rect);
    }
  }

  private syncText(): void {
    const text = this.stTooltip();
    if (this.panel) {
      this.panel.textContent = text;
    }
  }
}
