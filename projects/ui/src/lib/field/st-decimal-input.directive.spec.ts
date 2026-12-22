import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { StDecimalInput } from './st-decimal-input.directive';

@Component({
  imports: [StDecimalInput],
  template: `<input [stDecimal]="digits()" (input)="onInput()" />`,
})
class HostComponent {
  public readonly digits = signal<number | null>(2);
  public inputs = 0;
  public onInput(): void {
    this.inputs += 1;
  }
}

describe('StDecimalInput', () => {
  const create = async () => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    return { fixture, input, host: fixture.componentInstance };
  };

  /** Dispatches a cancelable `beforeinput`; returns false when the directive cancelled it. */
  const insert = (input: HTMLInputElement, data: string, inputType = 'insertText'): boolean =>
    input.dispatchEvent(new InputEvent('beforeinput', { data, inputType, cancelable: true, bubbles: true }));

  const type = (input: HTMLInputElement, text: string): void => {
    for (const char of text) {
      insert(input, char);
    }
  };

  it('accepts digits and one point with limited fraction digits', async () => {
    const { input } = await create();

    type(input, '12.345');

    expect(input.value).toBe('12.34');
  });

  it('types a decimal comma as a point', async () => {
    const { input } = await create();

    type(input, '3,5');

    expect(input.value).toBe('3.5');
  });

  it('rejects letters, signs and a second point', async () => {
    const { input } = await create();

    type(input, 'a-1.2.3');

    expect(input.value).toBe('1.23');
  });

  it('cleans pasted grouping spaces and replaces the selection', async () => {
    const { input } = await create();
    input.value = '99';
    input.setSelectionRange(0, 2);

    insert(input, '1 234,5', 'insertFromPaste');

    expect(input.value).toBe('1234.5');
  });

  it('notifies listeners through an input event', async () => {
    const { input, host } = await create();

    type(input, '12');

    expect(host.inputs).toBe(2);
  });

  it('allows only digits without fraction digits', async () => {
    const { fixture, input, host } = await create();
    host.digits.set(0);
    await fixture.whenStable();

    type(input, '7.5');

    expect(input.value).toBe('75');
  });

  it('does not touch the input when switched off and does not block deletion', async () => {
    const { fixture, input, host } = await create();
    host.digits.set(null);
    await fixture.whenStable();

    expect(insert(input, 'abc')).toBe(true);
    expect(input.hasAttribute('inputmode')).toBe(false);

    host.digits.set(2);
    await fixture.whenStable();
    expect(insert(input, '', 'deleteContentBackward')).toBe(true);
    expect(input.getAttribute('inputmode')).toBe('decimal');
  });
});
