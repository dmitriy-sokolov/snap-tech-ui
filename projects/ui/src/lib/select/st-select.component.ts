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

let nextSelectId = 0;

/** Single choice from a list. The field value is the option's `value`, `null` — nothing chosen. */
@Component({
  selector: 'st-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StFieldActions, StFieldShell, StKitIcon, StListbox],
  hostDirectives: [StDropdown],
  host: { class: 'block' },
  templateUrl: './st-select.component.html',
})
export class StSelect<T> {
  private readonly i18n = inject(StI18n);
  protected readonly dropdown = inject(StDropdown);
  protected readonly clearAriaLabel = this.i18n.translateSignal(
    ST_KIT_I18N_KEYS.textField.clear
  );

  public readonly label = input.required<string>();
  public readonly field = input.required<FieldTree<T | null>>();
  public readonly options = input.required<readonly StListboxOption<T>[]>();
  public readonly size = input<'s' | 'm'>('m');
  /** When false, `label` is only for assistive tech and the box is one line. */
  public readonly labelVisible = input(true);
  /** Shows a button that resets the value to `null`. */
  public readonly clearable = input(false);
  public readonly message = input<StFieldMessageInput>(null);

  protected readonly controlId = `st-select-${++nextSelectId}`;
  protected readonly listId = `${this.controlId}-list`;
  protected readonly feedbackId = stFieldFeedbackId(this.controlId);

  private readonly fieldState = createFieldState(this.field, this.message);
  protected readonly state = this.fieldState.state;
  private readonly value = this.fieldState.value;
  protected readonly required = this.fieldState.required;
  protected readonly feedback = this.fieldState.feedback;
  protected readonly ariaInvalid = this.fieldState.touchedInvalid;

  protected readonly selectedIndex = computed(() =>
    this.options().findIndex((option) => Object.is(option.value, this.value()))
  );
  protected readonly selectedValues = computed(() => {
    const value = this.value();
    return value === null ? [] : [value];
  });
  protected readonly selectedLabel = computed(
    () => this.options()[this.selectedIndex()]?.label ?? ''
  );
  protected readonly floated = computed(() => this.selectedIndex() >= 0 || this.dropdown.open());
  protected readonly showClear = computed(
    () => this.clearable() && this.selectedIndex() >= 0 && !this.state().disabled()
  );

  protected readonly navigator = new StListboxNavigator<T>({
    dropdown: this.dropdown,
    options: () => this.options(),
    selectedIndex: () => this.selectedIndex(),
    pick: (index) => this.pick(index),
  });

  protected toggle(): void {
    if (this.dropdown.open()) {
      this.dropdown.hide();
    } else {
      this.navigator.open();
    }
  }

  protected pick(index: number): void {
    const option = this.options()[index];
    if (option && !option.disabled) {
      this.fieldState.setValue(option.value);
      this.dropdown.hide();
    }
  }

  protected clear(): void {
    this.fieldState.setValue(null);
    this.state().markAsTouched();
  }
}
