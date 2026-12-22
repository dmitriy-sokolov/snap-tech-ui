import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { StI18n } from '@snap-tech/i18n';

import { ST_KIT_I18N_KEYS } from '../i18n/kit-i18n.keys';
import { StKitIcon } from '../icon/st-kit-icon.component';
import { StPopover } from '../popover/st-popover.component';
import { StPopoverTrigger } from '../popover/st-popover-trigger.directive';

let nextHintId = 0;

/** Small (i) button next to a label; the projected text opens in a popover on hover/focus. */
@Component({
  selector: 'st-info-hint',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StKitIcon, StPopover, StPopoverTrigger],
  templateUrl: './st-info-hint.component.html',
})
export class StInfoHint {
  protected readonly ariaLabel = inject(StI18n).translateSignal(
    ST_KIT_I18N_KEYS.infoHint.label
  );

  protected readonly popoverId = `st-info-hint-${++nextHintId}`;
}
