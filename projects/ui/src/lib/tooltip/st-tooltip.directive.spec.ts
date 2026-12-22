import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { installPopoverPolyfill } from '../listbox/popover-test.util';
import { StTooltip } from './st-tooltip.directive';

@Component({
  imports: [StTooltip],
  template: `
    <button type="button" [stTooltip]="text()" [stTooltipPlacement]="placement()">Сохранить</button>
  `,
})
class HostComponent {
  public readonly text = signal('Сохранить изменения');
  public readonly placement = signal<'above' | 'below'>('below');
}

describe('StTooltip', () => {
  beforeEach(() => {
    installPopoverPolyfill();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    document.querySelectorAll('.st-tooltip').forEach((node) => node.remove());
  });

  const create = async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const trigger = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const panel = document.getElementById(trigger.getAttribute('aria-describedby') ?? '') as HTMLElement;
    return { fixture, trigger, panel };
  };

  it('puts a hint popover on the host and describes it', async () => {
    const { trigger, panel } = await create();

    expect(panel.classList.contains('st-tooltip')).toBe(true);
    expect(panel.getAttribute('popover')).toBe('hint');
    expect(panel.getAttribute('role')).toBe('tooltip');
    expect(panel.textContent).toBe('Сохранить изменения');
    expect(trigger.getAttribute('aria-describedby')).toBe(panel.id);
    expect(document.body.contains(panel)).toBe(true);
  });

  it('opens on hover and closes on leave', async () => {
    const { trigger, panel } = await create();

    trigger.dispatchEvent(new Event('pointerenter', { bubbles: true }));
    expect(panel.dataset['popoverOpen']).toBe('true');

    trigger.dispatchEvent(new Event('pointerleave', { bubbles: true }));
    await new Promise((resolve) => {
      setTimeout(resolve, 120);
    });
    expect(panel.dataset['popoverOpen']).toBeUndefined();
  });

  it('opens on focus and closes on blur', async () => {
    const { trigger, panel } = await create();

    trigger.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(panel.dataset['popoverOpen']).toBe('true');

    trigger.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }));
    await new Promise((resolve) => {
      setTimeout(resolve, 120);
    });
    expect(panel.dataset['popoverOpen']).toBeUndefined();
  });

  it('updates the text when the input changes', async () => {
    const { fixture, panel } = await create();
    fixture.componentInstance.text.set('Другое');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(panel.textContent).toBe('Другое');
  });
});
