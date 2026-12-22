import { Directive } from '@angular/core';

/**
 * Styled native table: `<table stTable>`. Rows and cells stay plain markup; styles — `theme/table.css`.
 * A filter row is a second `tr.st-table__filters` in `thead`, not a field component.
 */
@Directive({
  selector: 'table[stTable]',
  host: { class: 'st-table' },
})
export class StTable {}
