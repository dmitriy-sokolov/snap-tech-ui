import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import { installPopoverPolyfill } from '../listbox/popover-test.util';
import type { StListboxOption } from '../listbox/st-listbox-option.types';
import { StMultiselect } from './st-multiselect.component';

const OPTIONS: Array<StListboxOption<number>> = [
  { value: 1, label: 'Сбер' },
  { value: 2, label: 'Тинькофф' },
  { value: 3, label: 'ВТБ' },
];

describe('StMultiselect', () => {
  beforeEach(() => {
    installPopoverPolyfill();
    TestBed.configureTestingModule({
      providers: [...stKitI18nTestProviders],
    });
  });

  const create = async (initial: number[] = []) => {
    const model = signal({ brokers: initial });
    const brokerForm = TestBed.runInInjectionContext(() => form(model, () => undefined));
    const fixture = TestBed.createComponent(StMultiselect<number>);
    fixture.componentRef.setInput('label', 'Брокеры');
    fixture.componentRef.setInput('field', brokerForm.brokers);
    fixture.componentRef.setInput('options', OPTIONS);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const trigger = root.querySelector('button[role="combobox"]') as HTMLButtonElement;
    const option = (index: number): HTMLElement =>
      root.querySelectorAll('[role="option"]')[index] as HTMLElement;
    return { fixture, model, root, trigger, option };
  };

  it('lists the chosen labels in option order', async () => {
    const { trigger } = await create([3, 1]);

    expect(trigger.textContent?.trim()).toBe('Сбер, ВТБ');
  });

  it('toggles options and keeps the list open', async () => {
    const { fixture, model, trigger, option } = await create();
    trigger.click();
    await fixture.whenStable();

    option(0).click();
    option(2).click();
    await fixture.whenStable();
    expect(model().brokers).toEqual([1, 3]);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(option(0).querySelector('.st-checkbox')?.getAttribute('data-checked')).toBe('true');
    expect(option(1).querySelector('.st-checkbox')?.getAttribute('data-checked')).toBe('false');

    option(0).click();
    await fixture.whenStable();
    expect(model().brokers).toEqual([3]);
  });

  it('toggles the active option with Space', async () => {
    const { fixture, model, trigger } = await create();

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true }));
    await fixture.whenStable();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', cancelable: true }));
    await fixture.whenStable();

    expect(model().brokers).toEqual([1]);
  });

  it('clears all choices', async () => {
    const { fixture, model, root } = await create([1, 2]);

    (root.querySelector('button[aria-label="Очистить"]') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(model().brokers).toEqual([]);
  });
});
