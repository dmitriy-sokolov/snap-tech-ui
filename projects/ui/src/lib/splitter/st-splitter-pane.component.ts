import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { StI18n } from '@snap-tech/i18n';

import { ST_KIT_I18N_KEYS } from '../i18n/kit-i18n.keys';
import { StSplitter } from './st-splitter.component';

@Component({
  selector: 'st-splitter-pane',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'st-splitter-pane',
    '[style.flex]': 'hostFlex()',
    '[style.width.px]': 'hostWidthPx()',
    '[style.height.px]': 'hostHeightPx()',
    '[style.minWidth.px]': 'hostMinWidthPx()',
    '[style.minHeight.px]': 'hostMinHeightPx()',
    '[style.maxWidth.px]': 'hostMaxWidthPx()',
    '[style.maxHeight.px]': 'hostMaxHeightPx()',
  },
  templateUrl: './st-splitter-pane.component.html',
})
export class StSplitterPane {
  /** Initial size in px; use `0` with `flex` for the remaining space. */
  public readonly size = input(200);
  public readonly minSize = input(120);
  public readonly maxSize = input(640);
  /** When true, pane grows to fill leftover space (only one per splitter). */
  public readonly flex = input(false);

  private readonly i18n = inject(StI18n);
  protected readonly gutterAriaLabel = this.i18n.translateSignal(
    ST_KIT_I18N_KEYS.splitter.resizeHandle
  );

  protected readonly splitter = inject(StSplitter);

  protected readonly paneIndex = (): number => this.splitter.indexOf(this);

  protected showGutter(): boolean {
    return this.splitter.indexOf(this) < this.splitter.paneCount() - 1;
  }

  /**
   * Sized pane: `none` so content in the other pane cannot compress it.
   * Flex pane: grow from 0, not from content size.
   */
  protected hostFlex(): string {
    let flex = 'none';
    if (this.flex()) {
      flex = '1 1 0%';
    }
    return flex;
  }

  protected readonly hostWidthPx = computed(() => {
    this.splitter.paneSizes();
    let width: number | null = null;
    if (this.splitter.orientation() === 'horizontal' && !this.flex()) {
      width = this.splitter.displaySizeFor(this);
    }
    return width;
  });

  protected readonly hostHeightPx = computed(() => {
    this.splitter.paneSizes();
    let height: number | null = null;
    if (this.splitter.orientation() === 'vertical' && !this.flex()) {
      height = this.splitter.displaySizeFor(this);
    }
    return height;
  });

  protected hostMinWidthPx(): number | null {
    let min: number | null = null;
    if (this.splitter.orientation() === 'horizontal') {
      min = this.flex() ? 0 : this.minSize();
    }
    return min;
  }

  protected hostMinHeightPx(): number | null {
    let min: number | null = null;
    if (this.splitter.orientation() === 'vertical') {
      min = this.flex() ? 0 : this.minSize();
    }
    return min;
  }

  protected hostMaxWidthPx(): number | null {
    let max: number | null = null;
    if (this.splitter.orientation() === 'horizontal' && !this.flex()) {
      max = this.maxSize();
    }
    return max;
  }

  protected hostMaxHeightPx(): number | null {
    let max: number | null = null;
    if (this.splitter.orientation() === 'vertical' && !this.flex()) {
      max = this.maxSize();
    }
    return max;
  }

  protected onGutterPointerDown(event: PointerEvent): void {
    this.splitter.beginResize(this.paneIndex(), event);
  }

  protected onGutterKeydown(event: KeyboardEvent): void {
    this.splitter.handleGutterKeydown(this.paneIndex(), event);
  }
}
