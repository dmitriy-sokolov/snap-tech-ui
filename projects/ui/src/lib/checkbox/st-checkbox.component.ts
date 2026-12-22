import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';

/** Checkbox bound to a boolean field; the label is the projected content. */
@Component({
  selector: 'st-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormField],
  templateUrl: './st-checkbox.component.html',
})
export class StCheckbox {
  public readonly field = input.required<FieldTree<boolean>>();
}
