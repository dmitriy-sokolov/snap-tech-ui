import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type StKitIconName =
  | 'xmark'
  | 'circle-info'
  | 'circle-exclamation'
  | 'chevron-left'
  | 'calendar'
  | 'file-empty'
  | 'trash'
  | 'arrow-rotate-right';
export type StKitIconSize = 's' | 'm' | 'l';

const SIZE_CLASS: Record<StKitIconSize, string> = {
  s: 'size-4',
  m: 'size-5',
  l: 'size-6',
};

/**
 * Internal glyphs of the kit controls (clear, chevron, feedback): `ui` does not depend on
 * `@snap-tech/icons`. For application icons use `st-icon` from `@snap-tech/icons`.
 */
@Component({
  selector: 'st-kit-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-flex shrink-0 items-center justify-center',
    '[class]': 'sizeClass()',
  },
  templateUrl: './st-kit-icon.component.html',
})
export class StKitIcon {
  public readonly name = input.required<StKitIconName>();
  /** @default 's' — 16px; `m` 20px; `l` 24px (trailing actions on M-sized controls) */
  public readonly size = input<StKitIconSize>('s');

  protected readonly sizeClass = computed(() => SIZE_CLASS[this.size()]);
}
