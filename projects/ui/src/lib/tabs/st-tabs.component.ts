import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

import { StTabItem } from './st-tabs.types';

@Component({
  selector: 'st-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'st-tabs' },
  templateUrl: './st-tabs.component.html',
})
export class StTabs {
  public readonly items = input.required<readonly StTabItem[]>();
  public readonly active = model.required<string>();
}
