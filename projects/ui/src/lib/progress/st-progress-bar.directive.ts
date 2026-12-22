import { Directive, input } from '@angular/core';

export type StProgressBarSize = 's' | 'm';

/** Indeterminate horizontal progress (`<progress>` without `value`). Styles in `theme/progress.css`. */
@Directive({
  selector: 'progress[stProgressBar]',
  host: {
    class: 'st-progress-bar',
    '[attr.data-size]': 'size()',
  },
})
export class StProgressBar {
  public readonly size = input<StProgressBarSize>('s');
}
