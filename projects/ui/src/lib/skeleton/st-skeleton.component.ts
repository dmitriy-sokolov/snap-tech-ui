import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Placeholder block for content that is still loading. Decorative: hidden from assistive tech,
 * mark the loading container with `aria-busy` instead.
 */
@Component({
  selector: 'st-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'st-skeleton',
    'aria-hidden': 'true',
    '[style.width]': 'width()',
    '[style.height]': 'height()',
  },
  template: '',
})
export class StSkeleton {
  /** Any CSS length, e.g. `40%`, `8rem`. */
  public readonly width = input('100%');
  /** Any CSS length, e.g. `1rem`. */
  public readonly height = input('1rem');
}
