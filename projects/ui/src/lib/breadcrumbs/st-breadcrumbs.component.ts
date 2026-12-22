import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import type { StBreadcrumb } from './st-breadcrumbs.types';

/** Trail of the current screen. An item with `navigable` is a button; the rest, including the current page, is text. */
@Component({
  selector: 'st-breadcrumbs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './st-breadcrumbs.component.html',
})
export class StBreadcrumbs {
  public readonly items = input.required<readonly StBreadcrumb[]>();
  public readonly itemClick = output<string>();

  protected onItemClick(id: string): void {
    this.itemClick.emit(id);
  }
}
