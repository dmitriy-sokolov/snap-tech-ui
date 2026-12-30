import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import { StI18n } from '@snap-tech/i18n';

import { StFieldControl } from '../field/st-field-control.directive';
import { StFieldActions } from '../field-shell/st-field-actions.directive';
import { stFieldFeedbackId, StFieldShell } from '../field-shell/st-field-shell.component';
import { createFieldState } from '../field-shell/st-field-state.util';
import { ST_KIT_I18N_KEYS } from '../i18n/kit-i18n.keys';
import { StKitIcon } from '../icon/st-kit-icon.component';
import { StDropdown } from '../listbox/st-dropdown.directive';
import type { StFieldMessageInput } from '../text-field/st-field-message.util';
import {
  applyDateMaskInput,
  backspaceDateMask,
  type DateMaskEditResult,
  dateMaskTemplate,
  deleteDateMask,
  expandDateEditMask,
  focusDateFieldEditCaret,
  formatDateText,
  insertDateMaskDigits,
  parseDateText,
  splitDateFieldHintParts,
  startOfDay,
} from './st-date.util';
import { StDatePopoverPanel } from './st-date-popover-panel.component';
import type { DayMarks } from './st-day-marks.types';
import { StMonthGrid } from './st-month-grid.component';

let nextDateFieldId = 0;

/**
 * Date (`дд.мм.гггг`) or date and time (`withTime`, `дд.мм.гггг чч:мм`) typed in or picked in a
 * calendar. The field value is a `Date` in local time, `null` — nothing entered. View, edit, and
 * calendar modes match {@link StDateRangeField}: commit from edit on blur or Enter; the calendar
 * stays open when a day is picked.
 */
@Component({
  selector: 'st-date-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StDatePopoverPanel, StFieldActions, StFieldControl, StFieldShell, StKitIcon, StMonthGrid],
  hostDirectives: [StDropdown],
  host: { class: 'block' },
  templateUrl: './st-date-field.component.html',
})
export class StDateField {
  private readonly i18n = inject(StI18n);
  private readonly injector = inject(Injector);
  protected readonly dropdown = inject(StDropdown);
  protected readonly clearAriaLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.textField.clear);
  protected readonly openAriaLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.dateField.open);
  protected readonly placeholder = this.i18n.translateSignal(ST_KIT_I18N_KEYS.dateField.placeholder);
  protected readonly hoursLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.dateField.hours);
  protected readonly minutesLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.dateField.minutes);

  public readonly label = input.required<string>();
  public readonly field = input.required<FieldTree<Date | null>>();
  /** Also ask for hours and minutes. */
  public readonly withTime = input(false);
  public readonly size = input<'s' | 'm'>('m');
  /** Shows a button that resets the value to `null`. */
  public readonly clearable = input(false);
  public readonly message = input<StFieldMessageInput>(null);

  /** Fires when the user commits a new value (edit blur/Enter, calendar, clear). */
  public readonly committed = output<Date | null>();

  protected readonly controlId = `st-date-field-${++nextDateFieldId}`;
  protected readonly calendarId = `${this.controlId}-calendar`;
  protected readonly feedbackId = stFieldFeedbackId(this.controlId);

  private readonly fieldState = createFieldState(this.field, this.message);
  protected readonly state = this.fieldState.state;
  protected readonly value = this.fieldState.value;
  protected readonly required = this.fieldState.required;
  protected readonly feedback = this.fieldState.feedback;
  protected readonly ariaInvalid = this.fieldState.touchedInvalid;

  protected readonly editing = signal(false);
  protected readonly focused = signal(false);
  private readonly typed = signal<string | null>(null);

  protected readonly input = viewChild<ElementRef<HTMLInputElement>>('input');
  protected readonly viewButton = viewChild<ElementRef<HTMLButtonElement>>('viewButton');

  protected readonly showFormatHint = computed(
    () => this.editing() && (this.focused() || this.typed() !== null)
  );

  protected readonly editDisplay = computed(() => {
    const withTime = this.withTime();
    const typed = this.typed();
    let display: string;
    if (typed === null) {
      const value = this.value();
      const formatted = value ? formatDateText(value, withTime) : '';
      display = this.showFormatHint() ? expandDateEditMask(formatted, withTime) : formatted;
    } else {
      display = typed;
    }
    return display;
  });
  protected readonly hintParts = computed(() => splitDateFieldHintParts(this.editDisplay()));

  protected readonly viewText = computed(() => {
    const value = this.value();
    return value ? formatDateText(value, this.withTime()) : '';
  });

  protected readonly calendarViewAnchor = signal(new Date());

  protected readonly calendarDayMarks = computed((): DayMarks => {
    const value = this.value();
    return {
      mode: 'single',
      selected: value ? startOfDay(value) : null,
    };
  });

  protected readonly hours = computed(() => this.value()?.getHours() ?? 0);
  protected readonly minutes = computed(() => this.value()?.getMinutes() ?? 0);

  protected readonly floated = computed(
    () => this.viewText() !== '' || this.editDisplay() !== '' || this.focused() || this.dropdown.open()
  );
  protected readonly showClear = computed(
    () =>
      this.clearable()
      && !this.state().disabled()
      && this.value() !== null
      && !this.editing()
  );

  protected enterEdit(): void {
    if (!this.state().disabled()) {
      this.dropdown.hide();
      this.editing.set(true);
      this.typed.set(null);
      afterNextRender(
        () => {
          const element = this.input()?.nativeElement;
          if (element) {
            element.focus();
            focusDateFieldEditCaret(element, this.editDisplay());
          }
        },
        { injector: this.injector }
      );
    }
  }

  protected openCalendar(): void {
    if (!this.state().disabled()) {
      this.editing.set(false);
      this.typed.set(null);
      this.focused.set(false);
      this.calendarViewAnchor.set(this.value() ?? new Date());
      this.dropdown.show();
      this.viewButton()?.nativeElement.focus();
    }
  }

  protected toggleCalendar(): void {
    if (this.dropdown.open()) {
      this.dropdown.hide();
    } else {
      this.openCalendar();
    }
  }

  protected onEditInput(event: Event): void {
    const element = event.target as HTMLInputElement;
    const template = dateMaskTemplate(this.withTime());
    const caretAfter = element.selectionStart ?? element.value.length;
    this.applyMaskResult(applyDateMaskInput(this.editSlotDraft(), element.value, template, caretAfter));
  }

  protected onEditBlur(): void {
    this.commitEditAndExit();
  }

  protected onEditFocus(): void {
    this.focused.set(true);
    this.dropdown.hide();
    afterNextRender(
      () => {
        const element = this.input()?.nativeElement;
        if (element) {
          focusDateFieldEditCaret(element, this.editDisplay());
        }
      },
      { injector: this.injector }
    );
  }

  protected onEditKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.cancelEdit();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.commitEditAndExit();
    } else if (event.key === 'ArrowDown' && !this.dropdown.open()) {
      event.preventDefault();
      this.openCalendar();
    } else if (!event.ctrlKey && !event.metaKey && !event.altKey) {
      this.handleMaskKeydown(event);
    }
  }

  protected pickDay(day: Date): void {
    const time = this.withTime() ? this.value() : null;
    const next = new Date(
      day.getFullYear(),
      day.getMonth(),
      day.getDate(),
      time?.getHours() ?? 0,
      time?.getMinutes() ?? 0
    );
    this.typed.set(null);
    this.commitValue(next);
  }

  protected changeTime(part: 'hours' | 'minutes', event: Event): void {
    const value = this.value();
    const inputEl = event.target as HTMLInputElement;
    if (value) {
      const max = part === 'hours' ? 23 : 59;
      const parsed = Math.min(max, Math.max(0, Math.trunc(Number(inputEl.value)) || 0));
      const next = new Date(value);
      if (part === 'hours') {
        next.setHours(parsed);
      } else {
        next.setMinutes(parsed);
      }
      this.commitValue(next);
    }
    inputEl.value = String(part === 'hours' ? this.hours() : this.minutes()).padStart(2, '0');
  }

  protected clear(): void {
    this.typed.set(null);
    this.commitValue(null);
    this.state().markAsTouched();
    this.dropdown.hide();
  }

  private commitEditAndExit(): void {
    if (this.editing()) {
      this.focused.set(false);
      this.editing.set(false);
      const parsed = parseDateText(this.editTextForParse(), this.withTime());
      this.typed.set(null);
      if (parsed !== null) {
        this.commitValue(parsed);
      }
      this.state().markAsTouched();
    }
  }

  private cancelEdit(): void {
    if (this.editing()) {
      this.typed.set(null);
      this.focused.set(false);
      this.editing.set(false);
    }
  }

  private handleMaskKeydown(event: KeyboardEvent): void {
    const element = this.input()?.nativeElement;
    if (element) {
      const template = dateMaskTemplate(this.withTime());
      const current = this.editSlotDraft();
      const start = element.selectionStart ?? current.length;
      const end = element.selectionEnd ?? start;
      if (event.key === 'Backspace') {
        event.preventDefault();
        this.applyMaskResult(backspaceDateMask(current, template, start, end));
      } else if (event.key === 'Delete') {
        event.preventDefault();
        this.applyMaskResult(deleteDateMask(current, template, start, end));
      } else if (/^\d$/.test(event.key)) {
        event.preventDefault();
        this.applyMaskResult(insertDateMaskDigits(current, template, start, end, event.key));
      } else if (event.key.length === 1) {
        event.preventDefault();
      }
    }
  }

  private applyMaskResult(result: DateMaskEditResult): void {
    const element = this.input()?.nativeElement;
    if (element) {
      element.value = result.value;
      element.setSelectionRange(result.caret, result.caret);
      this.typed.set(result.value);
    }
  }

  private editSlotDraft(): string {
    const typed = this.typed();
    let draft: string;
    if (typed === null) {
      const withTime = this.withTime();
      const value = this.value();
      draft = expandDateEditMask(value ? formatDateText(value, withTime) : '', withTime);
    } else {
      draft = typed;
    }
    return draft;
  }

  private editTextForParse(): string {
    return this.editSlotDraft();
  }

  private commitValue(date: Date | null): void {
    this.fieldState.setValue(date);
    this.committed.emit(date);
  }
}
