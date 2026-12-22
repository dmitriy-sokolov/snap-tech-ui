import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { StI18n } from '@snap-tech/i18n';

import { StButton } from '../button/st-button.directive';
import { ST_KIT_I18N_KEYS } from '../i18n/kit-i18n.keys';
import { StKitIcon } from '../icon/st-kit-icon.component';
import { isDayInsideRangeHighlight, isSameDay, monthGrid } from './st-date.util';
import type { DayMarks } from './st-day-marks.types';

const FIRST_YEAR = 1990;

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** Month grid: navigation and day selection. Popover and field chrome live in the host. */
@Component({
  selector: 'st-month-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StButton, StKitIcon],
  templateUrl: './st-month-grid.component.html',
})
export class StMonthGrid {
  private readonly i18n = inject(StI18n);

  protected readonly previousLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.dateField.previous);
  protected readonly nextLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.dateField.next);

  /** Month shown when the host opens the panel or resets the anchor. */
  public readonly viewAnchor = input.required<Date>();
  public readonly dayMarks = input.required<DayMarks>();

  public readonly daySelect = output<Date>();

  protected readonly level = signal<'days' | 'months'>('days');
  protected readonly viewYear = signal(new Date().getFullYear());
  protected readonly viewMonth = signal(new Date().getMonth());

  private readonly yearList = viewChild<ElementRef<HTMLElement>>('yearList');

  private readonly locale = computed(() => this.i18n.activeLang());
  private readonly today = new Date();

  protected readonly weekdays = computed(() => {
    const format = new Intl.DateTimeFormat(this.locale(), { weekday: 'short' });
    return Array.from({ length: 7 }, (_, index) => capitalize(format.format(new Date(2024, 0, 1 + index))));
  });
  protected readonly monthNames = computed(() => {
    const format = new Intl.DateTimeFormat(this.locale(), { month: 'short' });
    return Array.from({ length: 12 }, (_, index) => capitalize(format.format(new Date(2024, index, 1))));
  });
  protected readonly title = computed(() => {
    let title = String(this.viewYear());
    if (this.level() === 'days') {
      const month = new Intl.DateTimeFormat(this.locale(), { month: 'long' }).format(
        new Date(this.viewYear(), this.viewMonth(), 1)
      );
      title = `${capitalize(month)} ${this.viewYear()}`;
    }
    return title;
  });
  protected readonly days = computed(() => monthGrid(this.viewYear(), this.viewMonth()));
  protected readonly years = computed(() => {
    const first = Math.min(FIRST_YEAR, this.viewYear());
    const last = Math.max(this.today.getFullYear() + 1, this.viewYear());
    return Array.from({ length: last - first + 1 }, (_, index) => first + index);
  });

  constructor() {
    effect(() => {
      const anchor = this.viewAnchor();
      untracked(() => {
        this.viewYear.set(anchor.getFullYear());
        this.viewMonth.set(anchor.getMonth());
        this.level.set('days');
      });
    });
    effect(() => {
      const list = this.yearList()?.nativeElement;
      const selected = list?.querySelector<HTMLElement>('[data-selected="true"]');
      if (list && selected) {
        list.scrollTop = selected.offsetTop - (list.clientHeight / 2) + (selected.offsetHeight / 2);
      }
    });
  }

  protected toggleLevel(): void {
    this.level.update((level) => (level === 'days' ? 'months' : 'days'));
  }

  protected shift(step: 1 | -1): void {
    if (this.level() === 'days') {
      const next = new Date(this.viewYear(), this.viewMonth() + step, 1);
      this.viewYear.set(next.getFullYear());
      this.viewMonth.set(next.getMonth());
    } else {
      this.viewYear.update((year) => year + step);
    }
  }

  protected chooseMonth(month: number): void {
    this.viewMonth.set(month);
    this.level.set('days');
  }

  protected isSingleSelected(day: Date): boolean {
    const marks = this.dayMarks();
    return marks.mode === 'single' && marks.selected !== null && isSameDay(day, marks.selected);
  }

  protected isRangeStart(day: Date): boolean {
    const marks = this.dayMarks();
    return marks.mode === 'range' && marks.from !== null && isSameDay(day, marks.from);
  }

  protected isRangeEnd(day: Date): boolean {
    const marks = this.dayMarks();
    return marks.mode === 'range' && marks.to !== null && isSameDay(day, marks.to);
  }

  protected isInsideRange(day: Date): boolean {
    const marks = this.dayMarks();
    return marks.mode === 'range' && isDayInsideRangeHighlight(day, marks.from, marks.to);
  }

  protected showRangeHighlight(day: Date): boolean {
    const marks = this.dayMarks();
    return (
      marks.mode === 'range'
      && (marks.from !== null
        || marks.to !== null
        || this.isRangeStart(day)
        || this.isRangeEnd(day)
        || this.isInsideRange(day))
    );
  }

  protected isToday(day: Date): boolean {
    return isSameDay(day, this.today);
  }

  protected choose(day: Date): void {
    this.daySelect.emit(new Date(day.getFullYear(), day.getMonth(), day.getDate()));
  }
}
