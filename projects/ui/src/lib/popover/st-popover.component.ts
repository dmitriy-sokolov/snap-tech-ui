import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { popoverAnchorName } from './popover-anchor.util';

@Component({
  selector: 'st-popover',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './st-popover.component.html',
})
export class StPopover {
  public readonly panelId = input.required<string>();

  protected readonly anchorName = computed(() => popoverAnchorName(this.panelId()));
}
