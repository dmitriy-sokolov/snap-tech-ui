import {
  afterNextRender,
  computed,
  Directive,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { StI18n } from '@snap-tech/i18n';

import { stFieldFeedbackId } from '../field-shell/st-field-shell.component';
import { createFieldState } from '../field-shell/st-field-state.util';
import { ST_KIT_I18N_KEYS } from '../i18n/kit-i18n.keys';
import { StDropdown } from '../listbox/st-dropdown.directive';
import {
  backspaceDateRangeText,
  expandDateRangeEditMask,
  focusDateFieldEditCaret,
  formatDateRangeEditText,
  formatDateText,
  maskDateRangeText,
  normalizeDateRangeSides,
  parseDateRangeText,
  splitDateFieldHintParts,
  startOfDay,
} from './st-date.util';
import { type DateRangeFilter, emptyDateRangeFilter } from './st-date-range.types';
import type { DayMarks } from './st-day-marks.types';

let nextDateRangeFieldId = 0;

/** Shared date-range field behavior (edit mask, calendar, commits). Extend for custom chrome. */
@Directive()
export abstract class StDateRangeFieldBase {
  protected readonly i18n = inject(StI18n);
  protected readonly injector = inject(Injector);
  protected readonly dropdown = inject(StDropdown);

  protected readonly clearAriaLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.textField.clear);
  protected readonly openAriaLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.dateRangeField.open);
  protected readonly placeholder = this.i18n.translateSignal(ST_KIT_I18N_KEYS.dateRangeField.placeholder);
  protected readonly fromToggleLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.dateRangeField.fromToggle);
  protected readonly toToggleLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.dateRangeField.toToggle);
  protected readonly boundariesLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.dateRangeField.boundariesLabel);

  public readonly label = input.required<string>();
  public readonly withTime = input(false);
  public readonly size = input<'s' | 'm'>('m');
  public readonly clearable = input(false);

  /** Fires when the user commits a new range (edit blur, calendar, clear, both toggles off). */
  public readonly committed = output<DateRangeFilter>();

  protected get controlIdPrefix(): string {
    return 'st-date-range-field';
  }

  protected readonly controlId = `${this.controlIdPrefix}-${++nextDateRangeFieldId}`;
  protected readonly calendarId = `${this.controlId}-calendar`;
  protected readonly feedbackId = stFieldFeedbackId(this.controlId);

  protected abstract readonly fieldState: ReturnType<typeof createFieldState<DateRangeFilter>>;

  protected get state(): ReturnType<typeof createFieldState<DateRangeFilter>>['state'] {
    return this.fieldState.state;
  }
  protected get value(): ReturnType<typeof createFieldState<DateRangeFilter>>['value'] {
    return this.fieldState.value;
  }
  protected get required(): ReturnType<typeof createFieldState<DateRangeFilter>>['required'] {
    return this.fieldState.required;
  }
  protected get feedback(): ReturnType<typeof createFieldState<DateRangeFilter>>['feedback'] {
    return this.fieldState.feedback;
  }
  protected get ariaInvalid(): ReturnType<typeof createFieldState<DateRangeFilter>>['touchedInvalid'] {
    return this.fieldState.touchedInvalid;
  }

  protected readonly editing = signal(false);
  protected readonly focused = signal(false);
  private readonly typed = signal<string | null>(null);

  protected readonly fromOn = signal(false);
  protected readonly toOn = signal(false);
  /** First day of a two-click interval while both toggles are on. */
  private readonly draftPoint = signal<Date | null>(null);
  /** What the month grid paints; reset from committed when the popover opens. */
  private readonly popoverRange = signal<DateRangeFilter>(emptyDateRangeFilter());
  protected readonly calendarViewAnchor = signal(new Date());

  protected readonly input = viewChild<ElementRef<HTMLInputElement>>('input');
  protected readonly viewButton = viewChild<ElementRef<HTMLButtonElement>>('viewButton');

  protected readonly showFormatHint = computed(
    () => this.editing() && (this.focused() || this.typed() !== null)
  );

  protected readonly editDisplay = computed(() => {
    const withTime = this.withTime();
    const typed = this.typed();
    const raw = typed === null ? formatDateRangeEditText(this.value(), withTime) : typed;
    return this.showFormatHint() ? expandDateRangeEditMask(raw, withTime) : raw;
  });
  protected readonly hintParts = computed(() => splitDateFieldHintParts(this.editDisplay()));

  protected readonly viewText = computed(() => {
    const range = this.value();
    const format = (date: Date): string => formatDateText(date, this.withTime());
    let text = '';
    if (range.from && range.to) {
      text = this.i18n.instant(ST_KIT_I18N_KEYS.dateRangeField.fromTo, {
        from: format(range.from),
        to: format(range.to),
      });
    } else if (range.from) {
      text = this.i18n.instant(ST_KIT_I18N_KEYS.dateRangeField.fromOnly, { date: format(range.from) });
    } else if (range.to) {
      text = this.i18n.instant(ST_KIT_I18N_KEYS.dateRangeField.toOnly, { date: format(range.to) });
    }
    return text;
  });

  protected readonly floated = computed(
    () => this.viewText() !== '' || this.editDisplay() !== '' || this.focused() || this.dropdown.open()
  );

  protected readonly showClear = computed(() => {
    const range = this.value();
    return (
      this.clearable()
      && !this.state().disabled()
      && (range.from !== null || range.to !== null)
      && !this.editing()
    );
  });

  protected readonly calendarDayMarks = computed((): DayMarks => {
    const draft = this.draftPoint();
    const wire = this.popoverRange();
    return draft === null
      ? { mode: 'range', from: wire.from, to: wire.to }
      : { mode: 'single', selected: draft };
  });

  protected readonly popoverAnchorName = computed(() => this.resolvePopoverAnchorName());

  constructor() {
    effect(() => {
      if (this.dropdown.open()) {
        untracked(() => this.initPopoverFromModel());
      }
    });
  }

  protected resolvePopoverAnchorName(): string {
    return `--st-field-${this.controlId}`;
  }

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
            this.focusEditCaret(element);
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
      this.initPopoverFromModel();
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
    this.syncEditInput(maskDateRangeText(element.value.replace(/_/g, ''), this.withTime()));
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
          this.focusEditCaret(element);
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
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      this.syncEditInput(backspaceDateRangeText(this.editMaskedDraft(), this.withTime()));
    } else if (event.key === 'ArrowDown' && !this.dropdown.open()) {
      event.preventDefault();
      this.openCalendar();
    }
  }

  protected toggleFrom(event: Event): void {
    event.stopPropagation();
    this.fromOn.update((on) => !on);
    this.onBoundaryToggleChanged();
  }

  protected toggleTo(event: Event): void {
    event.stopPropagation();
    this.toOn.update((on) => !on);
    this.onBoundaryToggleChanged();
  }

  protected onPickDay(date: Date): void {
    const day = startOfDay(date);
    const fromActive = this.fromOn();
    const toActive = this.toOn();
    if (fromActive || toActive) {
      if (fromActive && !toActive) {
        const next = { from: day, to: null };
        this.popoverRange.set(next);
        this.commitValue(next);
      } else if (!fromActive && toActive) {
        const next = { from: null, to: day };
        this.popoverRange.set(next);
        this.commitValue(next);
      } else {
        const draft = this.draftPoint();
        if (draft === null) {
          this.draftPoint.set(day);
        } else {
          const next = normalizeDateRangeSides({ from: draft, to: day });
          this.draftPoint.set(null);
          this.popoverRange.set(next);
          this.commitValue(next);
        }
      }
    }
  }

  protected clear(): void {
    this.typed.set(null);
    this.draftPoint.set(null);
    this.popoverRange.set(emptyDateRangeFilter());
    this.commitValue(emptyDateRangeFilter());
    this.state().markAsTouched();
    this.dropdown.hide();
  }

  private commitEditAndExit(): void {
    if (this.editing()) {
      this.focused.set(false);
      this.editing.set(false);
      const parsed = parseDateRangeText(this.editTextForParse(), this.withTime());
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

  private syncEditInput(masked: string): void {
    const element = this.input()?.nativeElement;
    if (element) {
      const withTime = this.withTime();
      const expanded = expandDateRangeEditMask(masked, withTime);
      element.value = expanded;
      focusDateFieldEditCaret(element, expanded, { masked, withTime });
      this.typed.set(masked);
    }
  }

  private focusEditCaret(element: HTMLInputElement): void {
    const withTime = this.withTime();
    const masked = this.typed() ?? formatDateRangeEditText(this.value(), withTime);
    const expanded = expandDateRangeEditMask(masked, withTime);
    element.value = expanded;
    focusDateFieldEditCaret(element, expanded, { masked, withTime });
  }

  private editMaskedDraft(): string {
    const typed = this.typed();
    return typed === null ? formatDateRangeEditText(this.value(), this.withTime()) : typed;
  }

  private editTextForParse(): string {
    const typed = this.typed();
    return typed === null ? formatDateRangeEditText(this.value(), this.withTime()) : typed;
  }

  private initPopoverFromModel(): void {
    const range = this.value();
    this.fromOn.set(range.from !== null);
    this.toOn.set(range.to !== null);
    this.draftPoint.set(null);
    this.popoverRange.set({ from: range.from, to: range.to });
    this.calendarViewAnchor.set(range.from ?? range.to ?? new Date());
  }

  private onBoundaryToggleChanged(): void {
    this.draftPoint.set(null);
    this.popoverRange.set(emptyDateRangeFilter());
    if (!this.fromOn() && !this.toOn()) {
      this.commitValue(emptyDateRangeFilter());
    }
  }

  private commitValue(range: DateRangeFilter): void {
    this.fieldState.setValue(range);
    this.committed.emit(range);
  }
}
