import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import { StInfoHint } from './st-info-hint.component';

@Component({
  imports: [StInfoHint],
  template: `<st-info-hint>Текущая цена × количество</st-info-hint>`,
})
class HostComponent {}

describe('StInfoHint', () => {
  it('links the button to a popover with the projected text', async () => {
    TestBed.configureTestingModule({
      providers: [...stKitI18nTestProviders],
    });
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const root: HTMLElement = fixture.nativeElement;
    const button = root.querySelector('button') as HTMLButtonElement;
    const panel = root.querySelector('[popover]') as HTMLElement;

    expect(button.getAttribute('aria-label')).toBe('Подсказка');
    expect(button.getAttribute('aria-describedby')).toBe(panel.id);
    expect(panel.textContent?.trim()).toBe('Текущая цена × количество');
  });
});
