import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';

import { StButton } from '../button/st-button.directive';
import { StFieldControl } from '../field/st-field-control.directive';
import { StFieldActions } from '../field-shell/st-field-actions.directive';
import { StFieldShell } from '../field-shell/st-field-shell.component';
import { createFieldState } from '../field-shell/st-field-state.util';
import { StKitIcon } from '../icon/st-kit-icon.component';
import { StDropdown } from '../listbox/st-dropdown.directive';
import type { StFieldMessageInput } from '../text-field/st-field-message.util';
import { StDatePopoverPanel } from './st-date-popover-panel.component';
import type { DateRangeFilter } from './st-date-range.types';
import { StDateRangeFieldBase } from './st-date-range-field.base';
import { StMonthGrid } from './st-month-grid.component';

@Component({
  selector: 'st-date-range-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    StButton,
    StDatePopoverPanel,
    StFieldActions,
    StFieldControl,
    StFieldShell,
    StKitIcon,
    StMonthGrid,
  ],
  hostDirectives: [StDropdown],
  host: { class: 'block' },
  templateUrl: './st-date-range-field.component.html',
})
export class StDateRangeField extends StDateRangeFieldBase {
  public readonly field = input.required<FieldTree<DateRangeFilter>>();
  public readonly message = input<StFieldMessageInput>(null);

  protected readonly fieldState = createFieldState(this.field, this.message);
}
