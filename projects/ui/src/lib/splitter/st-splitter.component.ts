import { isPlatformBrowser } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChildren,
  effect,
  inject,
  input,
  PLATFORM_ID,
  signal,
} from '@angular/core';

import { applyPairResize } from './splitter-resize.util';
import { StSplitterPane } from './st-splitter-pane.component';

interface ResizeSession {
  gutterIndex: number;
  startPointer: number;
  startLeading: number;
  startTrailing: number;
}

/** Leading pane grows on +1; only keys valid for that orientation are listed. */
const GUTTER_KEY_DELTA_SIGN: Record<
  'horizontal' | 'vertical',
  Partial<Record<string, -1 | 1>>
> = {
  horizontal: { ArrowLeft: -1, ArrowRight: 1 },
  vertical: { ArrowUp: -1, ArrowDown: 1 },
};

@Component({
  selector: 'st-splitter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'st-splitter',
    '[class.st-splitter--vertical]': 'orientation() === "vertical"',
    '[class.st-splitter--no-border]': 'noBorder()',
  },
  templateUrl: './st-splitter.component.html',
})
export class StSplitter {
  public readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
  public readonly storageKey = input<string | null>(null);
  /** When false (default), gutter is a visible stroke between panes. */
  public readonly noBorder = input(false, { transform: booleanAttribute });

  private readonly platformId = inject(PLATFORM_ID);
  private readonly panesQuery = contentChildren(StSplitterPane);

  private readonly sizes = signal<number[]>([]);
  /** Pane sizes in px; read in pane templates for smooth drag updates. */
  public readonly paneSizes = this.sizes.asReadonly();
  private readonly resizeSession = signal<ResizeSession | null>(null);

  public readonly activeGutterIndex = signal(-1);

  public readonly paneCount = (): number => this.panesQuery().length;

  constructor() {
    effect(() => {
      const panes = this.panesQuery();
      const stored = this.readStoredSizes(panes.length);
      const next = panes.map((pane, index) => {
        let size = pane.size();

        if (stored[index] !== undefined) {
          size = stored[index];
        } else if (pane.flex()) {
          size = 0;
        }

        return size;
      });
      this.sizes.set(next);
    });
  }

  public indexOf(pane: StSplitterPane): number {
    return this.panesQuery().indexOf(pane);
  }

  public displaySizeFor(pane: StSplitterPane): number {
    const index = this.indexOf(pane);
    const current = this.sizes()[index];
    let result = pane.size();

    if (current !== undefined) {
      result = current;
    }

    return result;
  }

  public beginResize(gutterIndex: number, event: PointerEvent): void {
    const panes = this.panesQuery();
    const leading = panes[gutterIndex];
    const trailing = panes[gutterIndex + 1];

    if (leading && trailing) {
      event.preventDefault();
      const handle = event.currentTarget as HTMLElement | null;
      handle?.setPointerCapture?.(event.pointerId);

      const startPointer = this.orientation() === 'vertical' ? event.clientY : event.clientX;
      this.resizeSession.set({
        gutterIndex,
        startPointer,
        startLeading: this.displaySizeFor(leading),
        startTrailing: trailing.flex() ? 0 : this.displaySizeFor(trailing),
      });
      this.activeGutterIndex.set(gutterIndex);

      const onMove = (moveEvent: PointerEvent): void => {
        this.applyResizeMove(moveEvent);
      };

      const onUp = (upEvent: PointerEvent): void => {
        handle?.releasePointerCapture?.(upEvent.pointerId);
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
        document.removeEventListener('pointercancel', onUp);
        this.resizeSession.set(null);
        this.activeGutterIndex.set(-1);
        this.persistSizes();
      };

      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
      document.addEventListener('pointercancel', onUp);
    }
  }

  public handleGutterKeydown(gutterIndex: number, event: KeyboardEvent): void {
    const step = event.shiftKey ? 32 : 8;
    const sign = GUTTER_KEY_DELTA_SIGN[this.orientation()][event.key];
    let delta = 0;
    if (sign !== undefined) {
      delta = sign * step;
    }
    if (delta !== 0) {
      event.preventDefault();
      this.applyResizeDelta(gutterIndex, delta);
      this.persistSizes();
    }
  }

  private applyResizeMove(event: PointerEvent): void {
    const session = this.resizeSession();
    if (session) {
      const panes = this.panesQuery();
      const leading = panes[session.gutterIndex];
      const trailing = panes[session.gutterIndex + 1];
      if (leading && trailing) {
        const pointer = this.orientation() === 'vertical' ? event.clientY : event.clientX;
        const delta = pointer - session.startPointer;
        const trailingFlex = trailing.flex();

        const pair = applyPairResize(
          session.startLeading,
          session.startTrailing,
          delta,
          leading.minSize(),
          leading.maxSize(),
          trailingFlex ? 0 : trailing.minSize(),
          trailingFlex ? Number.MAX_SAFE_INTEGER : trailing.maxSize()
        );

        const sizes = [...this.sizes()];
        sizes[session.gutterIndex] = pair.leading;
        if (!trailingFlex) {
          sizes[session.gutterIndex + 1] = pair.trailing;
        }
        this.sizes.set(sizes);
      }
    }
  }

  private applyResizeDelta(gutterIndex: number, delta: number): void {
    const panes = this.panesQuery();
    const leading = panes[gutterIndex];
    const trailing = panes[gutterIndex + 1];
    if (leading && trailing) {
      const sizes = [...this.sizes()];
      const leadingSize = sizes[gutterIndex] ?? leading.size();
      const trailingFlex = trailing.flex();
      const trailingSize = trailingFlex ? 0 : sizes[gutterIndex + 1] ?? trailing.size();

      const pair = applyPairResize(
        leadingSize,
        trailingSize,
        delta,
        leading.minSize(),
        leading.maxSize(),
        trailingFlex ? 0 : trailing.minSize(),
        trailingFlex ? Number.MAX_SAFE_INTEGER : trailing.maxSize()
      );

      sizes[gutterIndex] = pair.leading;
      if (!trailingFlex) {
        sizes[gutterIndex + 1] = pair.trailing;
      }
      this.sizes.set(sizes);
    }
  }

  private readStoredSizes(length: number): number[] {
    let result: number[] = [];
    const key = this.storageKey();
    if (key && isPlatformBrowser(this.platformId)) {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as number[];
          if (Array.isArray(parsed) && parsed.length === length) {
            result = parsed;
          }
        } catch {
          result = [];
        }
      }
    }
    return result;
  }

  private persistSizes(): void {
    const key = this.storageKey();
    if (key && isPlatformBrowser(this.platformId)) {
      globalThis.localStorage?.setItem(key, JSON.stringify(this.sizes()));
    }
  }
}
