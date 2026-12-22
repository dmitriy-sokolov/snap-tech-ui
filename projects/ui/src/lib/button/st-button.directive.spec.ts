import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { StButton } from './st-button.directive';

@Component({
  imports: [StButton],
  template: `
    <button
      type="button"
      class="ghost-icon"
      st-button
      appearance="secondary"
      appearanceType="ghost"
      size="s"
      iconOnly
    >
      +
    </button>
    <button type="button" class="outline-secondary" st-button appearance="secondary" appearanceType="outline">
      Контур
    </button>
    <button type="button" class="success" st-button appearance="success">Ок</button>
    <button type="button" class="warning" st-button appearance="warning">Внимание</button>
    <button type="button" class="danger" st-button appearance="danger">Удалить</button>
    <button type="button" class="danger-ghost" st-button appearance="danger" appearanceType="ghost">Удалить</button>
  `,
})
class HostComponent {}

describe('StButton', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
  });

  it('applies secondary outline classes', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button.outline-secondary');
    expect(button.className).toContain('border-st-button-secondary');
    expect(button.className).toContain('text-st-button-secondary');
    expect(button.className).toContain('bg-transparent');
  });

  it('applies ghost icon-only classes', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button.ghost-icon');
    expect(button.className).toContain('border-0');
    expect(button.className).toContain('bg-transparent');
    expect(button.className).toContain('aria-pressed:bg-st-button-secondary-active');
    expect(button.className).toContain('size-st-button-s-icon');
  });

  it.each([
    ['success', 'success'],
    ['warning', 'warning'],
    ['danger', 'alarm'],
  ])('applies %s status colors for the fill appearance', (selector, token) => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector(`button.${selector}`);
    expect(button.className).toContain(`bg-st-status-${token}`);
    expect(button.className).toContain(`hover:bg-st-status-${token}-hover`);
  });

  it('colors only the text of a status ghost button', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button.danger-ghost');
    expect(button.className).toContain('text-st-status-alarm');
    expect(button.className).toContain('bg-transparent');
    expect(button.className).not.toContain('bg-st-status-alarm');
  });
});
