import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { StI18n } from '@snap-tech/i18n';

import { StDecimalInput } from '../field/st-decimal-input.directive';
import { StFieldControl } from '../field/st-field-control.directive';
import { StFieldActions } from '../field-shell/st-field-actions.directive';
import { stFieldFeedbackId, StFieldShell } from '../field-shell/st-field-shell.component';
import { createFieldState } from '../field-shell/st-field-state.util';
import { ST_KIT_I18N_KEYS } from '../i18n/kit-i18n.keys';
import { StKitIcon } from '../icon/st-kit-icon.component';
import type { StFieldMessageInput } from './st-field-message.util';

let nextFieldId = 0;

@Component({
  selector: 'st-text-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormField, StDecimalInput, StFieldActions, StFieldControl, StFieldShell, StKitIcon],
  templateUrl: './st-text-field.component.html',
})
export class StTextField {
  private readonly i18n = inject(StI18n);
  protected readonly clearAriaLabel = this.i18n.translateSignal(
    ST_KIT_I18N_KEYS.textField.clear
  );

  public readonly label = input.required<string>();
  public readonly field = input.required<FieldTree<string>>();
  /**
   * `decimal` — non-negative number kept as a string: digits and a point (a comma is accepted),
   * at most `fractionDigits` after the point.
   */
  public readonly type = input<'text' | 'email' | 'password' | 'decimal'>('text');
  /** For `type="decimal"`: how many digits are allowed after the decimal point. */
  public readonly fractionDigits = input(8);
  /** Unit shown after the value (e.g. a currency code); visible while the label is floated. */
  public readonly suffix = input<string | undefined>(undefined);
  public readonly autocomplete = input<string | undefined>(undefined);
  public readonly size = input<'s' | 'm'>('m');
  public readonly clearable = input(false);
  /**
   * Optional feedback (hint, advisory danger, etc.). Does not affect validity.
   * Client/server blocking errors come from `field()` validators and `submit()` integration.
   */
  public readonly message = input<StFieldMessageInput>(null);

  protected readonly controlId = `st-text-field-${++nextFieldId}`;
  protected readonly feedbackId = stFieldFeedbackId(this.controlId);

  protected readonly focused = signal(false);

  protected readonly inputType = computed(() => (this.type() === 'decimal' ? 'text' : this.type()));
  protected readonly decimalDigits = computed(() =>
    this.type() === 'decimal' ? this.fractionDigits() : null
  );

  private readonly fieldState = createFieldState(this.field, this.message);
  protected readonly state = this.fieldState.state;
  protected readonly required = this.fieldState.required;
  protected readonly feedback = this.fieldState.feedback;
  protected readonly ariaInvalid = this.fieldState.touchedInvalid;

  protected readonly labelFloated = computed(() => {
    const value = this.state().value();
    const hasValue = value !== '' && value !== null && value !== undefined;
    return hasValue || this.focused();
  });

  protected readonly showClear = computed(() => {
    let visible = false;
    if (this.clearable() && !this.state().disabled()) {
      const value = this.state().value();
      visible = value !== '' && value !== null && value !== undefined;
    }
    return visible;
  });

  protected readonly rowClass = computed(() =>
    this.suffix() ? 'flex items-baseline gap-2' : ''
  );
  protected readonly inputClass = computed(() =>
    this.suffix() ? 'block w-full min-w-0' : 'block w-full'
  );

  protected clearValue(event: MouseEvent): void {
    event.preventDefault();
    this.state().value.set('');
    this.state().markAsTouched();
  }
}
