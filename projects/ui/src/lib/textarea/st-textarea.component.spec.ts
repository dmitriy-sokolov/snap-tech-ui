import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, maxLength, required } from '@angular/forms/signals';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import { StTextarea } from './st-textarea.component';

describe('StTextarea', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...stKitI18nTestProviders],
    });
  });

  const create = (initial: string, rules: Parameters<typeof form<{ note: string }>>[1]) => {
    const model = signal({ note: initial });
    const noteForm = TestBed.runInInjectionContext(() => form(model, rules));
    const fixture = TestBed.createComponent(StTextarea);
    fixture.componentRef.setInput('label', 'Описание');
    fixture.componentRef.setInput('field', noteForm.note);
    fixture.detectChanges();
    return { fixture, noteForm, model, element: fixture.nativeElement as HTMLElement };
  };

  it('binds the label to a textarea and writes typed text to the model', () => {
    const { fixture, model, element } = create('', () => undefined);
    const textarea = element.querySelector('textarea') as HTMLTextAreaElement;
    const label = element.querySelector('label') as HTMLLabelElement;
    expect(label.htmlFor).toBe(textarea.id);

    textarea.value = 'Долгосрочные вложения';
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    expect(model().note).toBe('Долгосрочные вложения');
  });

  it('marks the label with an asterisk only for a required field', () => {
    const required$ = create('', (s) => required(s.note));
    const optional$ = create('', () => undefined);

    expect(required$.element.querySelector('label')?.textContent).toContain('*');
    expect(optional$.element.querySelector('label')?.textContent).not.toContain('*');
  });

  it('shows a length / max counter when the field has a maxLength rule', () => {
    const { element } = create('abc', (s) => maxLength(s.note, 1000));

    expect(element.textContent).toContain('3 / 1000');
  });

  it('has no counter without a maxLength rule', () => {
    const { element } = create('abc', () => undefined);

    expect(element.textContent).not.toContain('/');
  });

  it('updates the counter and flags exceeding the limit', () => {
    const { fixture, noteForm, element } = create('', (s) => maxLength(s.note, 5));
    noteForm.note().value.set('123456');
    fixture.detectChanges();

    const counter = Array.from(element.querySelectorAll('span')).find((span) =>
      span.textContent?.includes('6 / 5')
    );
    expect(counter?.className).toContain('text-st-status-alarm');
  });

  it('shows the validation message only after the field was touched', () => {
    const { fixture, noteForm, element } = create('x'.repeat(6), (s) =>
      maxLength(s.note, 5, { message: 'Слишком длинное описание' })
    );
    expect(element.querySelector('.sr-only')).toBeNull();

    noteForm.note().markAsTouched();
    fixture.detectChanges();

    expect(element.querySelector('.sr-only')?.textContent).toContain('Слишком длинное описание');
    expect(element.querySelector('textarea')?.getAttribute('aria-invalid')).toBe('true');
    expect(element.querySelector('button[aria-label="Слишком длинное описание"]')).not.toBeNull();
  });
});
