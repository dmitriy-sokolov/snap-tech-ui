import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';

/** On/off switch bound to a boolean field; the label is the projected content. */
@Component({
  selector: 'st-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormField],
  templateUrl: './st-toggle.component.html',
})
export class StToggle {
  public readonly field = input.required<FieldTree<boolean>>();
}
