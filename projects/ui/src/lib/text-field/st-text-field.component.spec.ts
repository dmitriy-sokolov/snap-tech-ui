import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { email, form, required } from '@angular/forms/signals';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import { fieldMessage } from './st-field-message.util';
import { StTextField } from './st-text-field.component';

describe('StTextField', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...stKitI18nTestProviders],
    });
  });

  it('binds label to control and shows validation error after touch', () => {
    TestBed.runInInjectionContext(() => {
      const model = signal({ email: '' });
      const emailForm = form(model, (s) => {
        required(s.email, { message: 'Укажите email' });
        email(s.email, { message: 'Некорректный email' });
      });

      const fixture = TestBed.createComponent(StTextField);
      fixture.componentRef.setInput('label', 'Email');
      fixture.componentRef.setInput('field', emailForm.email);
      fixture.componentRef.setInput('type', 'email');
      fixture.detectChanges();

      const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
      const label: HTMLLabelElement = fixture.nativeElement.querySelector('label');
      expect(label.htmlFor).toBe(input.id);

      input.dispatchEvent(new Event('blur'));
      emailForm.email().markAsTouched();
      fixture.detectChanges();

      const srError = fixture.nativeElement.querySelector('.sr-only');
      expect(srError?.textContent).toContain('Укажите email');

      const errorButton: HTMLButtonElement = fixture.nativeElement.querySelector(
        'button[aria-label="Укажите email"]'
      );
      expect(errorButton).toBeTruthy();
    });
  });

  it('shows external danger message without invalid field state', () => {
    TestBed.runInInjectionContext(() => {
      const model = signal({ email: 'user@example.com' });
      const emailForm = form(model, (s) => {
        email(s.email, { message: 'Некорректный email' });
      });

      const fixture = TestBed.createComponent(StTextField);
      fixture.componentRef.setInput('label', 'Email');
      fixture.componentRef.setInput('field', emailForm.email);
      fixture.componentRef.setInput('message', fieldMessage('Email занят', 'danger'));
      fixture.detectChanges();

      const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
      expect(input.getAttribute('aria-invalid')).toBeNull();

      const srError = fixture.nativeElement.querySelector('.sr-only');
      expect(srError?.textContent).toBe('Email занят');
    });
  });

  it('marks the label with an asterisk only for required fields', () => {
    TestBed.runInInjectionContext(() => {
      const model = signal({ name: '', note: '' });
      const modelForm = form(model, (s) => {
        required(s.name);
      });

      const labelOf = (field: typeof modelForm.name) => {
        const fixture = TestBed.createComponent(StTextField);
        fixture.componentRef.setInput('label', 'Поле');
        fixture.componentRef.setInput('field', field);
        fixture.detectChanges();
        return fixture.nativeElement.querySelector('label') as HTMLLabelElement;
      };

      expect(labelOf(modelForm.name).textContent).toContain('*');
      expect(labelOf(modelForm.note).textContent).not.toContain('*');
    });
  });

  it('prefers validation feedback over external message', () => {
    TestBed.runInInjectionContext(() => {
      const model = signal({ email: '' });
      const emailForm = form(model, (s) => {
        required(s.email, { message: 'Укажите email' });
      });

      const fixture = TestBed.createComponent(StTextField);
      fixture.componentRef.setInput('label', 'Email');
      fixture.componentRef.setInput('field', emailForm.email);
      fixture.componentRef.setInput('message', fieldMessage('Подсказка', 'info'));
      fixture.detectChanges();

      emailForm.email().markAsTouched();
      fixture.detectChanges();

      const srError = fixture.nativeElement.querySelector('.sr-only');
      expect(srError?.textContent).toBe('Укажите email');
    });
  });

  describe('decimal', () => {
    const create = (suffix?: string) => {
      const model = signal({ amount: '' });
      const amountForm = TestBed.runInInjectionContext(() => form(model, () => undefined));
      const fixture = TestBed.createComponent(StTextField);
      fixture.componentRef.setInput('label', 'Сумма');
      fixture.componentRef.setInput('field', amountForm.amount);
      fixture.componentRef.setInput('type', 'decimal');
      fixture.componentRef.setInput('fractionDigits', 2);
      if (suffix) {
        fixture.componentRef.setInput('suffix', suffix);
      }
      fixture.detectChanges();
      const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
      const type = (text: string): void => {
        for (const char of text) {
          input.dispatchEvent(
            new InputEvent('beforeinput', { data: char, inputType: 'insertText', cancelable: true })
          );
        }
        fixture.detectChanges();
      };
      return { fixture, input, model, type };
    };

    it('keeps a clean decimal string in the model', () => {
      const { model, input, type } = create();

      type('1a2,345');

      expect(input.type).toBe('text');
      expect(input.getAttribute('inputmode')).toBe('decimal');
      expect(model().amount).toBe('12.34');
    });

    it('shows the suffix only while the label is floated', () => {
      const { fixture, type } = create('RUB');
      const unit = (): HTMLElement => fixture.nativeElement.querySelector('span.text-st-text-secondary');

      expect(unit().textContent).toBe('RUB');
      expect(unit().classList.contains('invisible')).toBe(true);

      type('5');

      expect(unit().classList.contains('invisible')).toBe(false);
    });
  });
});
