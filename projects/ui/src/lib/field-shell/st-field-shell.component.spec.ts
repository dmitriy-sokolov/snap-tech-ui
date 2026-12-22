import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import type { StFieldFeedback } from '../text-field/st-field-feedback.types';
import { StFieldActions } from './st-field-actions.directive';
import { StFieldLeading } from './st-field-leading.directive';
import { StFieldShell } from './st-field-shell.component';

@Component({
  imports: [StFieldShell, StFieldActions, StFieldLeading],
  template: `
    <st-field-shell
      label="Сумма"
      controlId="amount"
      [floated]="floated()"
      [labelVisible]="labelVisible()"
      [required]="true"
      [size]="size()"
      [feedback]="feedback()"
    >
      <span stFieldLeading class="prefix">₽</span>
      <input id="amount" />
      <button stFieldActions type="button" class="action">x</button>
    </st-field-shell>
  `,
})
class HostComponent {
  public readonly floated = signal(false);
  public readonly labelVisible = signal(true);
  public readonly size = signal<'s' | 'm'>('m');
  public readonly feedback = signal<StFieldFeedback | null>(null);
}

describe('StFieldShell', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...stKitI18nTestProviders],
    });
  });

  const create = async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    return { fixture, root, host: fixture.componentInstance };
  };

  it('points the label at the control and marks it required', async () => {
    const { root } = await create();

    const label = root.querySelector('label') as HTMLLabelElement;
    expect(label.htmlFor).toBe('amount');
    expect(label.textContent).toContain('*');
  });

  it('hides the label and shortens the box when the label is not shown', async () => {
    const { fixture, root, host } = await create();
    host.labelVisible.set(false);
    host.size.set('s');
    await fixture.whenStable();

    const label = root.querySelector('label') as HTMLLabelElement;
    const box = root.querySelector('.st-field-shell__box') as HTMLElement;
    expect(label.classList.contains('sr-only')).toBe(true);
    expect(box.classList.contains('min-h-8')).toBe(true);
  });

  it('moves the label up when floated', async () => {
    const { fixture, root, host } = await create();
    const label = root.querySelector('label') as HTMLLabelElement;
    expect(label.classList.contains('text-sm')).toBe(true);

    host.floated.set(true);
    await fixture.whenStable();

    expect(label.classList.contains('text-xs')).toBe(true);
    expect(label.classList.contains('top-1')).toBe(true);
  });

  it('lays out leading, control and trailing actions in a row', async () => {
    const { root } = await create();

    const row = root.querySelector('.st-field-shell__row') as HTMLElement;
    expect(row.querySelector('.st-field-shell__leading .prefix')?.textContent).toBe('₽');
    expect(row.querySelector('.st-field-shell__main input')?.id).toBe('amount');
    expect(row.querySelector('.st-field-shell__trailing .st-field-shell__actions .action')).not.toBeNull();
  });

  it('shows feedback as hidden text, an icon button and a popover; danger gets the alarm border', async () => {
    const { fixture, root, host } = await create();
    expect(root.querySelector('.sr-only')).toBeNull();

    host.feedback.set({ kind: 'danger', message: 'Ошибка' });
    await fixture.whenStable();

    expect(root.querySelector('.sr-only')?.id).toBe('amount-feedback');
    expect(root.querySelector('.st-field-shell__feedback button[aria-label="Ошибка"]')).not.toBeNull();
    expect(root.querySelector('.st-field-shell__actions button[aria-label="Ошибка"]')).toBeNull();
    expect(root.querySelector('[popover]')?.textContent?.trim()).toBe('Ошибка');
    expect(
      (root.querySelector('.st-field-shell__box') as HTMLElement).classList.contains(
        'border-st-status-alarm'
      )
    ).toBe(true);
  });

  it('does not alarm the border for an info hint', async () => {
    const { fixture, root, host } = await create();

    host.feedback.set({ kind: 'info', message: 'Подсказка' });
    await fixture.whenStable();

    expect(
      (root.querySelector('.st-field-shell__box') as HTMLElement).classList.contains(
        'border-st-status-alarm'
      )
    ).toBe(false);
  });

  it('exposes shell size on the box for action control metrics', async () => {
    const { fixture, root, host } = await create();
    const box = root.querySelector('.st-field-shell__box') as HTMLElement;
    expect(box.getAttribute('data-size')).toBe('m');

    host.size.set('s');
    await fixture.whenStable();

    expect(box.getAttribute('data-size')).toBe('s');
  });
});
