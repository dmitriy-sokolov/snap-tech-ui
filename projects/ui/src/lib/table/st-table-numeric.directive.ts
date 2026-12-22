import { Directive } from '@angular/core';

/** Right-aligned tabular figures for amount columns: `<th stNumeric>`, `<td stNumeric>`. */
@Directive({
  selector: 'th[stNumeric], td[stNumeric]',
  host: { class: 'st-table__numeric' },
})
export class StTableNumeric {}
