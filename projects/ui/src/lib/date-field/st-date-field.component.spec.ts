import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import { installPopoverPolyfill } from '../listbox/popover-test.util';
import { StDateField } from './st-date-field.component';

describe('StDateField', () => {
  beforeEach(() => {
    installPopoverPolyfill();
    TestBed.configureTestingModule({ providers: [...stKitI18nTestProviders] });
  });

  const viewButton = (root: HTMLElement): HTMLButtonElement =>
    root.querySelector('st-field-shell button[type="button"]:not([aria-haspopup])') as HTMLButtonElement;

  const create = async (initial: Date | null = null, options: { withTime?: boolean; clearable?: boolean } = {}) => {
    const model = signal<{ at: Date | null }>({ at: initial });
    const dateForm = TestBed.runInInjectionContext(() => form(model, () => undefined));
    const fixture = TestBed.createComponent(StDateField);
    fixture.componentRef.setInput('label', 'Дата');
    fixture.componentRef.setInput('field', dateForm.at);
    fixture.componentRef.setInput('withTime', options.withTime ?? false);
    fixture.componentRef.setInput('clearable', options.clearable ?? false);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const opener = root.querySelector('button[aria-haspopup="dialog"]') as HTMLButtonElement;
    const enterEdit = async (): Promise<void> => {
      viewButton(root).click();
      await fixture.whenStable();
    };
    const input = (): HTMLInputElement => root.querySelector('input') as HTMLInputElement;
    const type = async (text: string): Promise<void> => {
      const element = input();
      element.value = text;
      element.dispatchEvent(new Event('input', { bubbles: true }));
      await fixture.whenStable();
    };
    const open = async (): Promise<void> => {
      opener.click();
      await fixture.whenStable();
    };
    const cell = (text: string): HTMLButtonElement =>
      Array.from(root.querySelectorAll<HTMLButtonElement>('.st-calendar__cell')).find(
        (button) => button.textContent?.trim() === text && button.dataset['outside'] !== 'true'
      ) as HTMLButtonElement;
    return { fixture, model, root, opener, enterEdit, input, type, open, cell, viewButton: () => viewButton(root) };
  };

  it('shows the value in view mode and floats the label', async () => {
    const { root, viewButton: view } = await create(new Date(2026, 9, 5));

    expect(view().textContent?.trim()).toBe('05.10.2026');
    expect(root.querySelector('label')?.classList.contains('text-xs')).toBe(true);
  });

  it('shows hours and minutes with `withTime` in view mode', async () => {
    const { viewButton: view } = await create(new Date(2026, 9, 5, 7, 3), { withTime: true });

    expect(view().textContent?.trim()).toBe('05.10.2026 07:03');
  });

  it('shows the edit mask while editing an empty field', async () => {
    const { fixture, enterEdit, input } = await create();

    await enterEdit();
    input().dispatchEvent(new Event('focus'));
    await fixture.whenStable();

    expect(input().selectionStart).toBe(0);
    expect(input().value).toBe('__.__.____');
    expect(input().classList.contains('st-date-field__input--masked')).toBe(true);
  });

  it('masks typed digits but commits only on blur', async () => {
    const commits: Array<Date | null> = [];
    const model = signal<{ at: Date | null }>({ at: null });
    const dateForm = TestBed.runInInjectionContext(() => form(model, () => undefined));
    const fixture = TestBed.createComponent(StDateField);
    fixture.componentRef.setInput('label', 'Дата');
    fixture.componentRef.setInput('field', dateForm.at);
    fixture.componentInstance.committed.subscribe((value) => commits.push(value));
    await fixture.whenStable();

    const root: HTMLElement = fixture.nativeElement;
    viewButton(root).click();
    await fixture.whenStable();
    const element = root.querySelector('input') as HTMLInputElement;

    element.value = '19102026';
    element.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();

    expect(model().at).toBeNull();
    expect(commits).toHaveLength(0);
    expect(element.value).toBe('19.10.2026');

    element.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(model().at).toEqual(new Date(2026, 9, 19));
    expect(commits).toHaveLength(1);
    expect(viewButton(root).textContent?.trim()).toBe('19.10.2026');
  });

  it('does not commit an invalid date on blur', async () => {
    const { fixture, model, enterEdit, input, type } = await create();

    await enterEdit();
    await type('31022026');
    input().dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(model().at).toBeNull();
  });

  it('keeps the model when edit ends with unfinished text', async () => {
    const { fixture, model, enterEdit, input, type, viewButton: view } = await create(new Date(2026, 9, 19));

    await enterEdit();
    await type('19.10.202');
    expect(model().at).toEqual(new Date(2026, 9, 19));

    input().dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(model().at).toEqual(new Date(2026, 9, 19));
    expect(view().textContent?.trim()).toBe('19.10.2026');
  });

  it('cancels edit on Escape without committing typed text', async () => {
    const commits: Array<Date | null> = [];
    const model = signal<{ at: Date | null }>({ at: null });
    const dateForm = TestBed.runInInjectionContext(() => form(model, () => undefined));
    const fixture = TestBed.createComponent(StDateField);
    fixture.componentRef.setInput('label', 'Дата');
    fixture.componentRef.setInput('field', dateForm.at);
    fixture.componentInstance.committed.subscribe((value) => commits.push(value));
    await fixture.whenStable();

    const root: HTMLElement = fixture.nativeElement;
    viewButton(root).click();
    await fixture.whenStable();
    const element = root.querySelector('input') as HTMLInputElement;

    element.value = '19102026';
    element.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(commits).toHaveLength(0);
    expect(model().at).toBeNull();
    expect(viewButton(root).querySelector('.text-st-text-tertiary')?.textContent?.trim()).toBe('Дата');
  });

  it('closes edit when opening the calendar', async () => {
    const { fixture, root, enterEdit, open } = await create(new Date(2026, 9, 19));

    await enterEdit();
    expect(root.querySelector('input')).toBeTruthy();

    await open();
    expect(root.querySelector('input')).toBeNull();
    expect(root.querySelector('.st-calendar')?.getAttribute('data-popover-open')).toBe('true');
    await fixture.whenStable();
  });

  it('opens the calendar on the month of the value and keeps it open after picking a day', async () => {
    const { fixture, model, root, opener, open, cell, viewButton: view } = await create(new Date(2026, 9, 19));
    expect(opener.getAttribute('aria-expanded')).toBe('false');
    expect(root.querySelector('.st-calendar__cell')).toBeNull();

    await open();
    expect(opener.getAttribute('aria-expanded')).toBe('true');
    expect(root.querySelector('.st-calendar__title')?.textContent?.trim()).toBe('Октябрь 2026');
    expect(root.querySelector('.st-calendar')?.getAttribute('data-popover-open')).toBe('true');
    expect(root.querySelector('[data-selected="true"]')?.textContent?.trim()).toBe('19');

    cell('20').click();
    await fixture.whenStable();

    expect(model().at).toEqual(new Date(2026, 9, 20));
    expect(view().textContent?.trim()).toBe('20.10.2026');
    expect(opener.getAttribute('aria-expanded')).toBe('true');
    expect(root.querySelector('.st-calendar')?.getAttribute('data-popover-open')).toBe('true');
  });

  it('moves between months and picks a month and a year', async () => {
    const { fixture, model, root, open, cell } = await create(new Date(2026, 9, 19));
    await open();

    (root.querySelectorAll('.st-calendar__header button')[2] as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(root.querySelector('.st-calendar__title')?.textContent?.trim()).toBe('Ноябрь 2026');

    (root.querySelector('.st-calendar__title') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(root.querySelector('.st-calendar__title')?.textContent?.trim()).toBe('2026');
    const years = Array.from(root.querySelectorAll('.st-calendar__years .st-calendar__cell'));
    expect(years[0].textContent?.trim()).toBe('1990');
    expect(root.querySelector('.st-calendar__years [data-selected="true"]')?.textContent?.trim()).toBe('2026');

    (years.find((year) => year.textContent?.trim() === '2024') as HTMLButtonElement).click();
    (Array.from(root.querySelectorAll('.st-calendar__month-grid button')).find(
      (month) => month.textContent?.trim().startsWith('Фев')
    ) as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(root.querySelector('.st-calendar__title')?.textContent?.trim()).toBe('Февраль 2024');

    cell('29').click();
    await fixture.whenStable();
    expect(model().at).toEqual(new Date(2024, 1, 29));
  });

  it('keeps the time of the value when another day is picked, and changes it from the calendar', async () => {
    const { fixture, model, root, opener, open, cell, viewButton: view } = await create(
      new Date(2026, 9, 19, 12, 30),
      { withTime: true }
    );
    await open();

    cell('20').click();
    await fixture.whenStable();
    expect(model().at).toEqual(new Date(2026, 9, 20, 12, 30));
    expect(opener.getAttribute('aria-expanded')).toBe('true');

    const [hours, minutes] = Array.from(root.querySelectorAll<HTMLInputElement>('.st-calendar__time input'));
    expect(hours.value).toBe('12');
    minutes.value = '75';
    minutes.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    expect(model().at).toEqual(new Date(2026, 9, 20, 12, 59));
    expect(minutes.value).toBe('59');
    expect(view().textContent?.trim()).toBe('20.10.2026 12:59');
  });

  it('disables the time inputs until there is a date', async () => {
    const { root, open } = await create(null, { withTime: true });
    await open();

    const inputs = Array.from(root.querySelectorAll<HTMLInputElement>('.st-calendar__time input'));
    expect(inputs.every((field) => field.disabled)).toBe(true);
  });

  it('opens the calendar from edit with ArrowDown', async () => {
    const { fixture, root, enterEdit, input, opener } = await create();

    await enterEdit();
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(opener.getAttribute('aria-expanded')).toBe('true');
    expect(root.querySelector('input')).toBeNull();
  });

  it('backspace removes the last digit across time segments', async () => {
    const { fixture, enterEdit, input } = await create(new Date(2026, 10, 1, 15, 57), {
      withTime: true,
    });

    await enterEdit();
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(input().value).toBe('01.11.2026 15:5_');
  });

  it('backspace steps from an empty time segment into hours', async () => {
    const { fixture, enterEdit, input } = await create(new Date(2026, 10, 1, 15, 0), { withTime: true });

    await enterEdit();
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }));
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }));
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(input().value).toBe('01.11.2026 1_:__');
  });

  it('replaces a selected day via keydown without shifting the rest of the date and time', async () => {
    const { fixture, model, enterEdit, input } = await create(new Date(2026, 11, 14, 10, 0), {
      withTime: true,
    });

    await enterEdit();
    const element = input();
    element.setSelectionRange(0, 2);
    element.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true, cancelable: true }));
    expect(element.value).toBe('1_.12.2026 10:00');
    expect(element.selectionStart).toBe(1);

    element.dispatchEvent(new KeyboardEvent('keydown', { key: '2', bubbles: true, cancelable: true }));
    expect(element.value).toBe('12.12.2026 10:00');
    expect(element.selectionStart).toBe(3);

    element.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(model().at).toEqual(new Date(2026, 11, 12, 10, 0));
  });

  it('replaces the whole selected date while preserving time', async () => {
    const { fixture, model, enterEdit, input } = await create(new Date(2026, 11, 14, 10, 0), {
      withTime: true,
    });

    await enterEdit();
    const element = input();
    element.setSelectionRange(0, 10);
    for (const digit of '05012027') {
      element.dispatchEvent(new KeyboardEvent('keydown', { key: digit, bubbles: true, cancelable: true }));
    }
    expect(element.value).toBe('05.01.2027 10:00');

    element.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(model().at).toEqual(new Date(2027, 0, 5, 10, 0));
  });

  it('clears a selected segment on Backspace and a slot under the caret on Delete', async () => {
    const { enterEdit, input } = await create(new Date(2026, 11, 14, 10, 0), { withTime: true });

    await enterEdit();
    const element = input();
    element.setSelectionRange(0, 2);
    element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }));
    expect(element.value).toBe('__.12.2026 10:00');
    expect(element.selectionStart).toBe(0);

    element.setSelectionRange(3, 3);
    element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true, cancelable: true }));
    expect(element.value).toBe('__._2.2026 10:00');
    expect(element.selectionStart).toBe(3);
  });

  it('clears the value only when clearable', async () => {
    const plain = await create(new Date(2026, 9, 19));
    expect(plain.root.querySelector('button[aria-label="Очистить"]')).toBeNull();

    const { fixture, model, root, viewButton: view } = await create(new Date(2026, 9, 19), { clearable: true });
    (root.querySelector('button[aria-label="Очистить"]') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(model().at).toBeNull();
    expect(view().querySelector('.text-st-text-tertiary')?.textContent?.trim()).toBe('Дата');
  });

  it('marks trailing action buttons as type="button" so they do not submit an enclosing form', async () => {
    const { root, opener } = await create(new Date(2026, 9, 19), { clearable: true });
    const clear = root.querySelector('button[aria-label="Очистить"]') as HTMLButtonElement;

    expect(opener.getAttribute('type')).toBe('button');
    expect(clear.getAttribute('type')).toBe('button');
  });
});
