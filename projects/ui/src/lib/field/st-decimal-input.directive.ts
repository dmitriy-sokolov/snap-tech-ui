import { Directive, ElementRef, inject, input } from '@angular/core';

const INSERT_TYPES: readonly string[] = [
  'insertText',
  'insertFromPaste',
  'insertFromDrop',
  'insertReplacementText',
];

/** Whitespace of any kind (grouping spaces, NBSP) is dropped, a decimal comma becomes a point. */
const normalize = (text: string): string => text.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');

const isDecimal = (value: string, fractionDigits: number): boolean =>
  fractionDigits === 0
    ? /^\d*$/.test(value)
    : new RegExp(`^\\d*(\\.\\d{0,${fractionDigits}})?$`).test(value);

/**
 * Lets a text input accept only a non-negative decimal number: digits and one decimal point,
 * with at most `stDecimal` fraction digits. A comma is typed as a point, spaces are ignored.
 * The value stays a string (money must not pass through a float); `null` switches the filter off.
 */
@Directive({
  selector: 'input[stDecimal]',
  host: {
    '[attr.inputmode]': 'stDecimal() === null ? null : "decimal"',
    '(beforeinput)': 'filter($event)',
  },
})
export class StDecimalInput {
  /** Maximum number of fraction digits, `null` — no filtering. */
  public readonly stDecimal = input.required<number | null>();

  private readonly host = inject<ElementRef<HTMLInputElement>>(ElementRef);

  protected filter(event: InputEvent): void {
    const fractionDigits = this.stDecimal();
    if (fractionDigits !== null && INSERT_TYPES.includes(event.inputType)) {
      event.preventDefault();
      const inputEl = this.host.nativeElement;
      const start = inputEl.selectionStart ?? inputEl.value.length;
      const end = inputEl.selectionEnd ?? start;
      const text = normalize(event.data ?? event.dataTransfer?.getData('text/plain') ?? '');
      if (isDecimal(inputEl.value.slice(0, start) + text + inputEl.value.slice(end), fractionDigits)) {
        inputEl.setRangeText(text, start, end, 'end');
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
  }
}
