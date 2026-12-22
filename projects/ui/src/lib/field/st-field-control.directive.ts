import { computed, Directive, input } from '@angular/core';

export type StFieldControlSize = 's' | 'm';
export type StFieldControlVariant = 'outline' | 'plain';

@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: 'input[st-field-control], textarea[st-field-control], button[st-field-control]',
  host: {
    '[class]': 'hostClasses()',
  },
})
export class StFieldControl {
  public readonly fieldSize = input<StFieldControlSize>('m');
  public readonly fieldInvalid = input(false);
  public readonly fieldVariant = input<StFieldControlVariant>('outline');

  protected readonly hostClasses = computed(() => {
    const sizeClass = this.fieldSize() === 's' ? 'text-xs' : 'text-sm';
    let classes: string;

    if (this.fieldVariant() === 'plain') {
      classes =
        `w-full min-w-0 border-0 bg-transparent p-0 text-st-text-primary outline-none `
        + `placeholder:text-transparent disabled:cursor-not-allowed disabled:opacity-50 ${
          sizeClass}`;
    } else {
      const base =
        'w-full min-w-0 rounded-st-control border bg-st-form-fill px-3 text-st-text-primary '
        + 'outline-none transition placeholder:text-st-text-tertiary '
        + 'focus-visible:border-st-form-active focus-visible:ring-2 focus-visible:ring-st-form-active/30 '
        + 'disabled:cursor-not-allowed disabled:opacity-50';

      const heightClass = this.fieldSize() === 's' ? 'h-6' : 'h-8';

      const borderClass = this.fieldInvalid()
        ? 'border-st-status-alarm'
        : 'border-st-form-stroke hover:border-st-form-stroke-hover';

      classes = `${base} ${heightClass} ${sizeClass} ${borderClass}`;
    }

    return classes;
  });
}
