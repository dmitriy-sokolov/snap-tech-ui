import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';

import { StFieldControl } from '../field/st-field-control.directive';
import { StFieldFooter } from '../field-shell/st-field-footer.directive';
import { stFieldFeedbackId, StFieldShell } from '../field-shell/st-field-shell.component';
import { createFieldState } from '../field-shell/st-field-state.util';

let nextTextareaId = 0;

/**
 * Multi-line text field. Grows with its content between a minimum and a maximum height, then scrolls.
 * Shows a `length / max` counter when the field has a `maxLength()` rule and a red `*` for `required()`.
 */
@Component({
  selector: 'st-textarea',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormField, StFieldControl, StFieldFooter, StFieldShell],
  templateUrl: './st-textarea.component.html',
})
export class StTextarea {
  public readonly label = input.required<string>();
  public readonly field = input.required<FieldTree<string>>();

  protected readonly controlId = `st-textarea-${++nextTextareaId}`;
  protected readonly feedbackId = stFieldFeedbackId(this.controlId);

  protected readonly focused = signal(false);

  private readonly fieldState = createFieldState(this.field);
  protected readonly state = this.fieldState.state;
  protected readonly required = this.fieldState.required;
  protected readonly feedback = this.fieldState.feedback;
  protected readonly ariaInvalid = this.fieldState.touchedInvalid;

  protected readonly maxLength = computed(() => this.state().maxLength?.());

  protected readonly length = computed(() => this.state().value().length);

  protected readonly overLimit = computed(() => {
    const max = this.maxLength();
    return max !== undefined && this.length() > max;
  });

  protected readonly labelFloated = computed(() => this.length() > 0 || this.focused());
}
