import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import { installPopoverPolyfill } from '../listbox/popover-test.util';
import { type DateRangeFilter, emptyDateRangeFilter } from './st-date-range.types';
import { StDateRangeField } from './st-date-range-field.component';

describe('StDateRangeField', () => {
  beforeEach(() => {
    installPopoverPolyfill();
    TestBed.configureTestingModule({ providers: [...stKitI18nTestProviders] });
  });

  const create = async (initial: DateRangeFilter) => {
    const model = signal<{ period: DateRangeFilter }>({ period: initial });
    const periodForm = TestBed.runInInjectionContext(() => form(model, () => undefined));
    const fixture = TestBed.createComponent(StDateRangeField);
    fixture.componentRef.setInput('label', 'Период');
    fixture.componentRef.setInput('field', periodForm.period);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const opener = root.querySelector('button[aria-haspopup="dialog"]') as HTMLButtonElement;
    const open = async (): Promise<void> => {
      opener.click();
      await fixture.whenStable();
    };
    const boundToggle = (label: string): HTMLButtonElement =>
      Array.from(root.querySelectorAll<HTMLButtonElement>('.st-calendar__bounds-toggles button')).find(
        (button) => button.textContent?.trim() === label
      ) as HTMLButtonElement;
    const rangeCells = (): HTMLButtonElement[] =>
      Array.from(
        root.querySelectorAll<HTMLButtonElement>(
          '.st-calendar__cell[data-range-start], .st-calendar__cell[data-range-end], .st-calendar__cell[data-in-range]'
        )
      );
    const cell = (day: string): HTMLButtonElement | undefined =>
      Array.from(root.querySelectorAll<HTMLButtonElement>('.st-calendar__cell')).find(
        (button) => button.textContent?.trim() === day && button.dataset['outside'] !== 'true'
      );
    const inRangeCells = (): HTMLButtonElement[] =>
      Array.from(root.querySelectorAll<HTMLButtonElement>('.st-calendar__cell[data-in-range="true"]'));
    return { fixture, model, open, boundToggle, rangeCells, cell, inRangeCells };
  };

  it('highlights all days before «До» in the calendar for a to-only value', async () => {
    const to = new Date(2026, 9, 15);
    const { open, cell, inRangeCells } = await create({ from: null, to });

    await open();

    expect(cell('15')?.getAttribute('data-range-end')).toBe('true');
    expect(inRangeCells().map((button) => button.textContent?.trim())).toEqual([
      '28',
      '29',
      '30',
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '10',
      '11',
      '12',
      '13',
      '14',
    ]);
  });

  it('highlights all days after «От» in the calendar for a from-only value', async () => {
    const from = new Date(2026, 9, 14);
    const { open, cell, inRangeCells } = await create({ from, to: null });

    await open();

    expect(cell('14')?.getAttribute('data-range-start')).toBe('true');
    const highlighted = inRangeCells().map((button) => button.textContent?.trim());
    expect(highlighted).toContain('15');
    expect(highlighted).toContain('31');
    expect(highlighted).not.toContain('14');
  });

  it('enters two-click range mode when «До» is turned on for a from-only value', async () => {
    const from = new Date(2026, 9, 14);
    const { model, open, boundToggle, rangeCells, cell, fixture } = await create({ from, to: null });

    await open();
    expect(cell('14')?.getAttribute('data-range-start')).toBe('true');

    boundToggle('До').click();
    await fixture.whenStable();

    expect(rangeCells()).toHaveLength(0);
    expect(cell('14')?.hasAttribute('data-range-start')).toBe(false);
    expect(model().period).toEqual({ from, to: null });
  });

  it('clears the grid when «До» is toggled off without committing a new range', async () => {
    const from = new Date(2026, 9, 7);
    const to = new Date(2026, 9, 16);
    const { model, open, boundToggle, rangeCells, fixture } = await create({ from, to });

    await open();
    expect(rangeCells().length).toBeGreaterThan(1);

    boundToggle('До').click();
    await fixture.whenStable();

    expect(rangeCells()).toHaveLength(0);
    expect(model().period).toEqual({ from, to });
  });

  it('clears calendar highlights when «От» is off but the model still has a lower bound', async () => {
    const from = new Date(2026, 9, 7);
    const to = new Date(2026, 9, 16);
    const { model, open, boundToggle, rangeCells, fixture } = await create({ from, to });

    await open();
    boundToggle('От').click();
    await fixture.whenStable();

    expect(rangeCells()).toHaveLength(0);
    expect(model().period).toEqual({ from, to });
  });

  it('commits an empty range when both boundary toggles are off', async () => {
    const from = new Date(2026, 9, 7);
    const to = new Date(2026, 9, 16);
    const { model, open, boundToggle, rangeCells, fixture } = await create({ from, to });

    await open();
    boundToggle('От').click();
    boundToggle('До').click();
    await fixture.whenStable();

    expect(rangeCells()).toHaveLength(0);
    expect(model().period).toEqual({ from: null, to: null });
  });

  it('stays in edit mode while typing and commits on blur', async () => {
    const commits: DateRangeFilter[] = [];
    const model = signal<{ period: DateRangeFilter }>({ period: emptyDateRangeFilter() });
    const periodForm = TestBed.runInInjectionContext(() => form(model, () => undefined));
    const fixture = TestBed.createComponent(StDateRangeField);
    fixture.componentRef.setInput('label', 'Период');
    fixture.componentRef.setInput('field', periodForm.period);
    fixture.componentInstance.committed.subscribe((range) => commits.push(range));
    await fixture.whenStable();

    const root: HTMLElement = fixture.nativeElement;
    const viewButton = root.querySelector(
      'st-field-shell button[type="button"]:not([aria-haspopup])'
    ) as HTMLButtonElement;
    viewButton.click();
    await fixture.whenStable();
    const input = root.querySelector('input') as HTMLInputElement;

    input.value = '01032025';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();

    expect(root.querySelector('input')).toBeTruthy();
    expect(commits).toHaveLength(0);
    expect(model().period).toEqual(emptyDateRangeFilter());

    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(
      root.querySelector('st-field-shell button[type="button"]:not([aria-haspopup])')
    ).toBeTruthy();
    expect(commits).toHaveLength(1);
    expect(model().period.from).toEqual(new Date(2025, 2, 1));
    expect(model().period.to).toBeNull();
  });

  it('cancels edit on Escape without committing typed text', async () => {
    const commits: DateRangeFilter[] = [];
    const model = signal<{ period: DateRangeFilter }>({ period: emptyDateRangeFilter() });
    const periodForm = TestBed.runInInjectionContext(() => form(model, () => undefined));
    const fixture = TestBed.createComponent(StDateRangeField);
    fixture.componentRef.setInput('label', 'Период');
    fixture.componentRef.setInput('field', periodForm.period);
    fixture.componentInstance.committed.subscribe((range) => commits.push(range));
    await fixture.whenStable();

    const root: HTMLElement = fixture.nativeElement;
    const viewButton = root.querySelector(
      'st-field-shell button[type="button"]:not([aria-haspopup])'
    ) as HTMLButtonElement;
    viewButton.click();
    await fixture.whenStable();
    const input = root.querySelector('input') as HTMLInputElement;

    input.value = '01032025';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(commits).toHaveLength(0);
    expect(model().period).toEqual(emptyDateRangeFilter());
    expect(
      root.querySelector('st-field-shell button[type="button"]:not([aria-haspopup])')
    ).toBeTruthy();
  });

  it('replaces a selected day in one side of the range without shifting the other side', async () => {
    const from = new Date(2026, 11, 14);
    const to = new Date(2026, 11, 20);
    const { fixture, model } = await create({ from, to });
    const root: HTMLElement = fixture.nativeElement;
    const viewButton = root.querySelector(
      'st-field-shell button[type="button"]:not([aria-haspopup])'
    ) as HTMLButtonElement;
    viewButton.click();
    await fixture.whenStable();
    const input = root.querySelector('input') as HTMLInputElement;

    input.setSelectionRange(0, 2);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true, cancelable: true }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: '2', bubbles: true, cancelable: true }));
    expect(input.value).toBe('12.12.2026 — 20.12.2026');

    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(model().period).toEqual({
      from: new Date(2026, 11, 12),
      to: new Date(2026, 11, 20),
    });
  });
});
