import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import { installPopoverPolyfill } from '../listbox/popover-test.util';
import type { StListboxOption } from '../listbox/st-listbox-option.types';
import { StAutocomplete } from './st-autocomplete.component';

const SUGGESTIONS: Array<StListboxOption<number>> = [
  { value: 10, label: 'SBER', description: 'Сбербанк' },
  { value: 11, label: 'SBERP', description: 'Сбербанк (прив.)' },
];

describe('StAutocomplete', () => {
  beforeEach(() => {
    installPopoverPolyfill();
    TestBed.configureTestingModule({
      providers: [...stKitI18nTestProviders],
    });
  });

  const create = async (initial: number | null = null) => {
    const model = signal<{ asset: number | null }>({ asset: initial });
    const assetForm = TestBed.runInInjectionContext(() => form(model, () => undefined));
    const fixture = TestBed.createComponent(StAutocomplete<number>);
    fixture.componentRef.setInput('label', 'Бумага');
    fixture.componentRef.setInput('field', assetForm.asset);
    fixture.componentRef.setInput('options', []);
    const queries: string[] = [];
    fixture.componentInstance.query.subscribe((text) => queries.push(text));
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const input = root.querySelector('input') as HTMLInputElement;
    const type = async (text: string): Promise<void> => {
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await fixture.whenStable();
    };
    const suggest = async (options: Array<StListboxOption<number>>): Promise<void> => {
      fixture.componentRef.setInput('options', options);
      await fixture.whenStable();
    };
    return { fixture, model, root, input, queries, type, suggest };
  };

  it('emits the typed text and opens the list with suggestions', async () => {
    const { root, input, queries, type, suggest } = await create();

    await type('sb');
    await suggest(SUGGESTIONS);

    expect(queries).toEqual(['sb']);
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(Array.from(root.querySelectorAll('[role="option"]')).map((o) => o.textContent?.trim())).toEqual([
      'SBERСбербанк',
      'SBERPСбербанк (прив.)',
    ]);
  });

  it('picks a suggestion: sets the value, shows its label and closes', async () => {
    const { fixture, model, root, input, type, suggest } = await create();
    await type('sb');
    await suggest(SUGGESTIONS);

    (root.querySelectorAll('[role="option"]')[1] as HTMLElement).click();
    await fixture.whenStable();
    await suggest([]);

    expect(model().asset).toBe(11);
    expect(input.value).toBe('SBERP');
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('picks the active suggestion with Enter', async () => {
    const { fixture, model, input, type, suggest } = await create();
    await type('sb');
    await suggest(SUGGESTIONS);

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    await fixture.whenStable();

    expect(model().asset).toBe(11);
  });

  it('drops the value when the text is edited and restores the label on blur only if chosen', async () => {
    const { fixture, model, input, type, suggest } = await create();
    await type('sb');
    await suggest(SUGGESTIONS);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    await fixture.whenStable();
    expect(model().asset).toBe(10);

    await type('sbe');
    expect(model().asset).toBeNull();

    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(input.value).toBe('');
  });

  it('shows the label of a value set from outside when the option is known', async () => {
    const { fixture, model, input, suggest } = await create();

    await suggest(SUGGESTIONS);
    model.set({ asset: 10 });
    await fixture.whenStable();

    expect(input.value).toBe('SBER');
  });

  it('says nothing was found for a query without suggestions and shows loading', async () => {
    const { fixture, root, type } = await create();
    await type('zz');
    expect(root.querySelector('.st-listbox__note')?.textContent).toContain('Ничего не найдено');

    fixture.componentRef.setInput('loading', true);
    await fixture.whenStable();
    expect(root.querySelector('.st-listbox__note')?.textContent).toContain('Загрузка');
  });
});
