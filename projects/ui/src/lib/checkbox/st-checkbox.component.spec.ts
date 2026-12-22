import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { disabled, form } from '@angular/forms/signals';

import { StCheckbox } from './st-checkbox.component';

@Component({
  imports: [StCheckbox],
  template: `<st-checkbox [field]="settings.includeSub">Включая субсчета</st-checkbox>`,
})
class HostComponent {
  public readonly model = signal({ includeSub: false });
  public readonly lock = signal(false);
  public readonly settings = form(this.model, (s) => {
    disabled(s.includeSub, () => this.lock());
  });
}

describe('StCheckbox', () => {
  const create = async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    return { fixture, input, host: fixture.componentInstance };
  };

  it('shows the projected label next to a checkbox', async () => {
    const { fixture, input } = await create();

    expect(input.type).toBe('checkbox');
    expect(fixture.nativeElement.querySelector('label').textContent).toContain('Включая субсчета');
  });

  it('writes the checked state to the model and reads it back', async () => {
    const { fixture, input, host } = await create();

    input.click();
    await fixture.whenStable();
    expect(host.model().includeSub).toBe(true);

    host.model.set({ includeSub: false });
    await fixture.whenStable();
    expect(input.checked).toBe(false);
  });

  it('is disabled with the field', async () => {
    const { fixture, input, host } = await create();

    host.lock.set(true);
    await fixture.whenStable();

    expect(input.disabled).toBe(true);
  });
});
