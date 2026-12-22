import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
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
import { StListbox } from '../listbox/st-listbox.component';
import { StListboxNavigator } from '../listbox/st-listbox-navigator';
import type { StListboxOption } from '../listbox/st-listbox-option.types';
import type { StFieldMessageInput } from '../text-field/st-field-message.util';

let nextAutocompleteId = 0;

/**
 * Search-as-you-type choice. The owner reacts to `query` (debounce, request) and passes the
 * suggestions through `options`. The field value is the chosen option's `value`; editing the text
 * drops it, and leaving the field with unfinished text restores the chosen option's label.
 */
@Component({
  selector: 'st-autocomplete',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StFieldActions, StFieldControl, StFieldShell, StKitIcon, StListbox],
  hostDirectives: [StDropdown],
  host: { class: 'block' },
  templateUrl: './st-autocomplete.component.html',
})
export class StAutocomplete<T> {
  private readonly i18n = inject(StI18n);
  protected readonly dropdown = inject(StDropdown);
  protected readonly clearAriaLabel = this.i18n.translateSignal(
    ST_KIT_I18N_KEYS.textField.clear
  );

  public readonly label = input.required<string>();
  public readonly field = input.required<FieldTree<T | null>>();
  /** Current suggestions. */
  public readonly options = input.required<readonly StListboxOption<T>[]>();
  public readonly size = input<'s' | 'm'>('m');
  /** Suggestions are being loaded. */
  public readonly loading = input(false);
  public readonly message = input<StFieldMessageInput>(null);

  /** Text typed by the user. */
  public readonly query = output<string>();

  protected readonly controlId = `st-autocomplete-${++nextAutocompleteId}`;
  protected readonly listId = `${this.controlId}-list`;
  protected readonly feedbackId = stFieldFeedbackId(this.controlId);

  private readonly fieldState = createFieldState(this.field, this.message);
  protected readonly state = this.fieldState.state;
  private readonly value = this.fieldState.value;
  protected readonly required = this.fieldState.required;
  protected readonly feedback = this.fieldState.feedback;
  protected readonly ariaInvalid = this.fieldState.touchedInvalid;

  protected readonly focused = signal(false);
  /** Text being edited; `null` — show the label of the chosen option. */
  private readonly typed = signal<string | null>(null);
  /** The suggestion list is replaced by later queries, so the chosen label is remembered. */
  private readonly picked = signal<{ value: T; label: string } | null>(null);

  protected readonly selectedValues = computed(() => {
    const value = this.value();
    return value === null ? [] : [value];
  });

  private readonly selectedLabel = computed(() => {
    const value = this.value();
    let label = '';
    if (value !== null) {
      const option = this.options().find((candidate) => Object.is(candidate.value, value));
      const picked = this.picked();
      label = option?.label ?? (picked && Object.is(picked.value, value) ? picked.label : '');
    }
    return label;
  });

  protected readonly display = computed(() => this.typed() ?? this.selectedLabel());
  protected readonly floated = computed(() => this.display() !== '' || this.focused());
  protected readonly showClear = computed(
    () => this.display() !== '' && !this.state().disabled()
  );
  protected readonly listOpen = computed(
    () =>
      this.dropdown.open()
      && (this.options().length > 0 || this.loading() || this.display().trim() !== '')
  );

  protected readonly navigator = new StListboxNavigator<T>({
    dropdown: this.dropdown,
    options: () => this.options(),
    selectedIndex: () => -1,
    pick: (index) => this.pick(index),
    textual: true,
  });

  constructor() {
    effect(() => {
      this.options();
      untracked(() => this.navigator.reset());
    });
  }

  protected onInput(event: Event): void {
    const text = (event.target as HTMLInputElement).value;
    this.typed.set(text);
    if (this.value() !== null) {
      this.fieldState.setValue(null);
    }
    this.dropdown.show();
    this.query.emit(text);
  }

  protected pick(index: number): void {
    const option = this.options()[index];
    if (option && !option.disabled) {
      this.picked.set({ value: option.value, label: option.label });
      this.typed.set(null);
      this.fieldState.setValue(option.value);
      this.dropdown.hide();
    }
  }

  protected onBlur(): void {
    this.focused.set(false);
    this.typed.set(null);
    this.state().markAsTouched();
  }

  protected clear(): void {
    this.typed.set(null);
    this.fieldState.setValue(null);
    this.state().markAsTouched();
    this.dropdown.hide();
  }
}
