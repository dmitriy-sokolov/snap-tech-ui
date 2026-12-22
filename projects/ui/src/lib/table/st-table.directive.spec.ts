import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { StTable } from './st-table.directive';
import { StTableNumeric } from './st-table-numeric.directive';

@Component({
  imports: [StTable, StTableNumeric],
  template: `
    <table stTable>
      <tbody>
        <tr data-selected="true">
          <td>Сбер</td>
          <td stNumeric>10</td>
        </tr>
      </tbody>
    </table>
  `,
})
class HostComponent {}

describe('StTable', () => {
  it('marks the table and numeric cells with kit classes', async () => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('table')?.classList.contains('st-table')).toBe(true);
    expect(root.querySelectorAll('td')[0].classList.contains('st-table__numeric')).toBe(false);
    expect(root.querySelectorAll('td')[1].classList.contains('st-table__numeric')).toBe(true);
  });
});
