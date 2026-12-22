import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { StI18n } from '@snap-tech/i18n';

import { ST_KIT_I18N_KEYS } from '../i18n/kit-i18n.keys';
import type { StListboxOption } from './st-listbox-option.types';

/** Id of the option at `index` inside the list `listId`; fields point `aria-activedescendant` at it. */
export const stListboxOptionId = (listId: string, index: number): string => `${listId}-option-${index}`;

/**
 * Dropdown panel of the options (native popover, anchored to the field box). Presentational:
 * the owning field keeps focus, handles keys and the open state.
 */
@Component({
  selector: 'st-listbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './st-listbox.component.html',
})
export class StListbox<T> {
  private readonly i18n = inject(StI18n);

  protected readonly emptyLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.listbox.empty);
  protected readonly loadingLabel = this.i18n.translateSignal(
    ST_KIT_I18N_KEYS.listbox.loading
  );

  public readonly listId = input.required<string>();
  /** CSS anchor name of the field box (`StFieldShell.anchorName`). */
  public readonly anchorName = input.required<string>();
  public readonly options = input.required<readonly StListboxOption<T>[]>();
  public readonly selected = input<readonly T[]>([]);
  /** Options get a checkbox and a pick does not close the list. */
  public readonly multiple = input(false);
  public readonly open = input(false);
  public readonly activeIndex = input(-1);
  public readonly loading = input(false);

  public readonly pick = output<number>();
  public readonly hover = output<number>();

  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');

  protected readonly selectedValues = computed(() => new Set<T>(this.selected()));

  constructor() {
    effect(() => {
      const panel = this.panel().nativeElement;
      if (this.open()) {
        panel.showPopover();
      } else {
        panel.hidePopover();
      }
    });
    effect(() => {
      const index = this.activeIndex();
      if (this.open() && index >= 0) {
        document.getElementById(stListboxOptionId(this.listId(), index))?.scrollIntoView?.({
          block: 'nearest',
        });
      }
    });
  }

  protected optionId(index: number): string {
    return stListboxOptionId(this.listId(), index);
  }
}
