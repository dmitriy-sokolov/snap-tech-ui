import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  input,
} from '@angular/core';

import { StPanelHeaderActions } from './st-panel-header-actions.directive';
import { StPanelHeaderLeading } from './st-panel-header-leading.directive';
import { StPanelHeaderMain } from './st-panel-header-main.directive';

@Component({
  selector: 'st-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'st-panel',
  },
  templateUrl: './st-panel.component.html',
})
export class StPanel {
  public readonly title = input<string | null>(null);
  public readonly subtitle = input<string | null>(null);
  /** When true, body has no padding (table, nested layout). */
  public readonly flush = input(false);

  private readonly leading = contentChildren(StPanelHeaderLeading);
  private readonly heading = contentChildren(StPanelHeaderMain);
  private readonly actions = contentChildren(StPanelHeaderActions);

  protected readonly hasLeading = computed(() => this.leading().length > 0);
  protected readonly hasActions = computed(() => this.actions().length > 0);
  protected readonly hasTitleBlock = computed(
    () => this.hasHeading() || Boolean(this.subtitle())
  );
  /** Title text or projected heading (`stPanelHeaderMain`), e.g. breadcrumbs. */
  protected readonly hasHeading = computed(() => Boolean(this.title()) || this.heading().length > 0);

  protected readonly showHeader = computed(
    () => this.hasTitleBlock() || this.hasLeading() || this.hasActions()
  );

  protected readonly bodyClass = computed(() =>
    this.flush() ? 'st-panel__body st-panel__body--flush' : 'st-panel__body'
  );
}
