import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import { StI18n } from '@snap-tech/i18n';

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

let nextMultiselectId = 0;

/** Several choices from a list. The field value is the array of chosen `value`s; the list stays open while picking. */
@Component({
  selector: 'st-multiselect',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StFieldActions, StFieldShell, StKitIcon, StListbox],
  hostDirectives: [StDropdown],
  host: { class: 'block' },
  templateUrl: './st-multiselect.component.html',
})
export class StMultiselect<T> {
  private readonly i18n = inject(StI18n);
  protected readonly dropdown = inject(StDropdown);
  protected readonly clearAriaLabel = this.i18n.translateSignal(
    ST_KIT_I18N_KEYS.textField.clear
  );

  public readonly label = input.required<string>();
  public readonly field = input.required<FieldTree<T[]>>();
  public readonly options = input.required<readonly StListboxOption<T>[]>();
  public readonly size = input<'s' | 'm'>('m');
  public readonly message = input<StFieldMessageInput>(null);

  protected readonly controlId = `st-multiselect-${++nextMultiselectId}`;
  protected readonly listId = `${this.controlId}-list`;
  protected readonly feedbackId = stFieldFeedbackId(this.controlId);

  private readonly fieldState = createFieldState(this.field, this.message);
  protected readonly state = this.fieldState.state;
  private readonly value = this.fieldState.value;
  protected readonly required = this.fieldState.required;
  protected readonly feedback = this.fieldState.feedback;
  protected readonly ariaInvalid = this.fieldState.touchedInvalid;

  protected readonly selectedValues = computed(() => this.value());
  protected readonly selectedLabel = computed(() => {
    const chosen = new Set<T>(this.selectedValues());
    return this.options()
      .filter((option) => chosen.has(option.value))
      .map((option) => option.label)
      .join(', ');
  });
  protected readonly floated = computed(
    () => this.selectedValues().length > 0 || this.dropdown.open()
  );
  protected readonly showClear = computed(
    () => this.selectedValues().length > 0 && !this.state().disabled()
  );

  protected readonly navigator = new StListboxNavigator<T>({
    dropdown: this.dropdown,
    options: () => this.options(),
    selectedIndex: () => -1,
    pick: (index) => this.toggleOption(index),
  });

  protected toggle(): void {
    if (this.dropdown.open()) {
      this.dropdown.hide();
    } else {
      this.navigator.open();
    }
  }

  protected toggleOption(index: number): void {
    const option = this.options()[index];
    if (option && !option.disabled) {
      const current = this.selectedValues();
      this.fieldState.setValue(
        current.includes(option.value)
          ? current.filter((value) => value !== option.value)
          : [...current, option.value]
      );
    }
  }

  protected clear(): void {
    this.fieldState.setValue([]);
    this.state().markAsTouched();
  }
}
