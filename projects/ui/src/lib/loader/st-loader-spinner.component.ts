import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type StLoaderSize = 's' | 'm' | 'l';

const LOADER_SIZE_HOST_CLASS: Record<StLoaderSize, string> = {
  s: 'inline-block size-5 shrink-0 text-st-status-info',
  m: 'inline-block size-7 shrink-0 text-st-status-info',
  l: 'inline-block size-10 shrink-0 text-st-status-info',
};

@Component({
  selector: 'st-loader-spinner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostSizeClass()',
    role: 'img',
    '[attr.aria-label]': 'label()',
  },
  templateUrl: './st-loader-spinner.component.html',
})
export class StLoaderSpinner {
  public readonly size = input<StLoaderSize>('m');
  /** Accessible name; set by `StLoader` from `kit.loader.label` or `stLoaderLabel`. */
  public readonly label = input.required<string>();

  protected readonly hostSizeClass = computed(() => LOADER_SIZE_HOST_CLASS[this.size()]);
}
