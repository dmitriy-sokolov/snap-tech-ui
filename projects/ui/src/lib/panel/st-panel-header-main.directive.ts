import { Directive } from '@angular/core';

/** Project into `st-panel` header title slot (e.g. breadcrumbs instead of `title`). */
@Directive({
  selector: '[stPanelHeaderMain]',
})
export class StPanelHeaderMain {}
