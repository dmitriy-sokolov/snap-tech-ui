import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import { installPopoverPolyfill } from '../listbox/popover-test.util';
import type { StListboxOption } from '../listbox/st-listbox-option.types';
import { StSelect } from './st-select.component';

const OPTIONS: Array<StListboxOption<number>> = [
  { value: 1, label: 'RUB' },
  { value: 2, label: 'USD', disabled: true },
  { value: 3, label: 'EUR' },
];

describe('StSelect', () => {
  beforeEach(() => {
    installPopoverPolyfill();
    TestBed.configureTestingModule({
      providers: [...stKitI18nTestProviders],
    });
  });

  const create = async (initial: number | null = null, clearable = false) => {
    const model = signal<{ currency: number | null }>({ currency: initial });
    const selectForm = TestBed.runInInjectionContext(() => form(model, () => undefined));
    const fixture = TestBed.createComponent(StSelect<number>);
    fixture.componentRef.setInput('label', 'Валюта');
    fixture.componentRef.setInput('field', selectForm.currency);
    fixture.componentRef.setInput('options', OPTIONS);
    fixture.componentRef.setInput('clearable', clearable);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const trigger = root.querySelector('button[role="combobox"]') as HTMLButtonElement;
    const optionTexts = (): string[] =>
      Array.from(root.querySelectorAll('[role="option"]')).map((o) => o.textContent?.trim() ?? '');
    const press = async (key: string): Promise<void> => {
      trigger.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      await fixture.whenStable();
    };
    return { fixture, model, root, trigger, optionTexts, press };
  };

  it('shows the label of the chosen option and floats the label', async () => {
    const { trigger, root } = await create(3);

    expect(trigger.textContent?.trim()).toBe('EUR');
    expect(root.querySelector('label')?.classList.contains('text-xs')).toBe(true);
  });

  it('opens when the chevron is clicked', async () => {
    const { fixture, root, trigger } = await create();
    const chevron = root.querySelector(
      '.st-field-shell__actions button[aria-hidden="true"]'
    ) as HTMLButtonElement;

    chevron.click();
    await fixture.whenStable();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });

  it('opens on click and picks an option, which closes the list', async () => {
    const { fixture, model, root, trigger, optionTexts } = await create();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(optionTexts()).toEqual([]);

    trigger.click();
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(optionTexts()).toEqual(['RUB', 'USD', 'EUR']);
    expect(root.querySelector('.st-listbox')?.getAttribute('data-popover-open')).toBe('true');

    (root.querySelectorAll('[role="option"]')[2] as HTMLElement).click();
    await fixture.whenStable();

    expect(model().currency).toBe(3);
    expect(trigger.textContent?.trim()).toBe('EUR');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(root.querySelector('.st-listbox')?.hasAttribute('data-popover-open')).toBe(false);
  });

  it('does not pick a disabled option', async () => {
    const { fixture, model, root, trigger } = await create();
    trigger.click();
    await fixture.whenStable();

    (root.querySelectorAll('[role="option"]')[1] as HTMLElement).click();
    await fixture.whenStable();

    expect(model().currency).toBeNull();
  });

  it('navigates with the keyboard skipping disabled options', async () => {
    const { fixture, model, root, trigger, press } = await create();

    await press('ArrowDown');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(root.querySelector('[data-active="true"]')?.textContent?.trim()).toBe('RUB');

    await press('ArrowDown');
    expect(root.querySelector('[data-active="true"]')?.textContent?.trim()).toBe('EUR');
    expect(trigger.getAttribute('aria-activedescendant')).toBe(
      root.querySelector('[data-active="true"]')?.id
    );

    await press('Enter');
    await fixture.whenStable();
    expect(model().currency).toBe(3);
  });

  it('opens on the chosen option', async () => {
    const { fixture, root, trigger } = await create(3);

    trigger.click();
    await fixture.whenStable();

    expect(root.querySelector('[data-active="true"]')?.textContent?.trim()).toBe('EUR');
    expect(root.querySelector('[aria-selected="true"]')?.textContent?.trim()).toBe('EUR');
  });

  it('closes on Escape and on a press outside', async () => {
    const { fixture, trigger, press } = await create();
    trigger.click();
    await fixture.whenStable();

    await press('Escape');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    trigger.click();
    await fixture.whenStable();
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('clears the value only when clearable', async () => {
    const plain = await create(1);
    expect(plain.root.querySelector('button[aria-label="Очистить"]')).toBeNull();

    const { fixture, model, root } = await create(1, true);
    (root.querySelector('button[aria-label="Очистить"]') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(model().currency).toBeNull();
    expect(root.querySelector('button[role="combobox"]')?.textContent?.trim()).toBe('');
  });
});
