import { booleanAttribute, computed, Directive, input } from '@angular/core';

export type StButtonAppearance = 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
export type StButtonAppearanceType = 'fill' | 'outline' | 'ghost';
export type StButtonSize = 's' | 'xm' | 'm';

type StButtonSizeMode = 'icon' | 'label';

/** Literal class names so Tailwind @source can emit spacing utilities from @theme. */
const ST_BUTTON_SIZE_CLASS: Record<StButtonSizeMode, Record<StButtonSize, string>> = {
  icon: {
    s: 'size-st-button-s-icon p-0 text-xs',
    xm: 'size-st-button-xm-icon p-0 text-xs',
    m: 'size-st-button-m-icon p-0 text-sm',
  },
  label: {
    s: 'h-st-button-s-height min-h-st-button-s-height px-2 text-xs',
    xm: 'h-st-button-xm-height min-h-st-button-xm-height px-4 text-xs',
    m: 'h-8 min-h-8 px-4 text-sm',
  },
};

/** Status colors share one shape: solid fill, outline, or ghost. Class names stay literal for Tailwind. */
const statusAppearance = (
  fill: string,
  outline: string,
  ghostText: string
): Record<StButtonAppearanceType, () => string> => ({
  fill: () => fill,
  outline: () => outline,
  ghost: () => `border-0 bg-transparent ${ghostText} hover:bg-st-button-ghost-hover`,
});

const ST_BUTTON_APPEARANCE_CLASS: Record<
  StButtonAppearance,
  Record<StButtonAppearanceType, (iconOnly: boolean) => string>
> = {
  primary: {
    fill: () =>
      'bg-st-button-primary text-st-text-on-solid hover:bg-st-button-primary-hover '
      + 'active:bg-st-button-primary-active',
    outline: () =>
      'border border-st-button-primary bg-transparent text-st-button-primary hover:bg-st-button-ghost-hover '
      + 'hover:border-st-button-primary-hover hover:text-st-button-primary-hover '
      + 'active:border-st-button-primary-active',
    ghost: () =>
      'border-0 bg-transparent text-st-button-primary hover:bg-st-button-ghost-hover '
      + 'active:text-st-button-primary-active',
  },
  secondary: {
    fill: () =>
      'border border-st-border bg-st-bg-page text-st-text-primary hover:bg-st-button-ghost-hover '
      + 'active:bg-st-button-secondary-active',
    outline: () =>
      'border border-st-button-secondary bg-transparent text-st-button-secondary hover:bg-st-button-ghost-hover '
      + 'hover:border-st-button-secondary-hover hover:text-st-button-secondary-hover '
      + 'active:border-st-button-secondary-active',
    ghost: (iconOnly) => {
      const textClass = iconOnly ? 'text-st-text-primary' : 'text-st-text-secondary';

      return (
        `border-0 bg-transparent ${textClass} hover:bg-st-button-ghost-hover `
        + 'hover:text-st-text-primary active:bg-st-button-secondary-active '
        + 'aria-pressed:bg-st-button-secondary-active hover:aria-pressed:bg-st-button-secondary-active'
      );
    },
  },
  success: statusAppearance(
    'bg-st-status-success text-st-text-on-solid hover:bg-st-status-success-hover '
      + 'active:bg-st-status-success-hover',
    'border border-st-status-success bg-transparent text-st-status-success hover:bg-st-button-ghost-hover '
      + 'hover:border-st-status-success-hover hover:text-st-status-success-hover '
      + 'active:border-st-status-success-hover',
    'text-st-status-success'
  ),
  warning: statusAppearance(
    'bg-st-status-warning text-st-text-on-solid hover:bg-st-status-warning-hover '
      + 'active:bg-st-status-warning-hover',
    'border border-st-status-warning bg-transparent text-st-status-warning hover:bg-st-button-ghost-hover '
      + 'hover:border-st-status-warning-hover hover:text-st-status-warning-hover '
      + 'active:border-st-status-warning-hover',
    'text-st-status-warning'
  ),
  danger: statusAppearance(
    'bg-st-status-alarm text-st-text-on-solid hover:bg-st-status-alarm-hover '
      + 'active:bg-st-status-alarm-hover',
    'border border-st-status-alarm bg-transparent text-st-status-alarm hover:bg-st-button-ghost-hover '
      + 'hover:border-st-status-alarm-hover hover:text-st-status-alarm-hover '
      + 'active:border-st-status-alarm-hover',
    'text-st-status-alarm'
  ),
};

@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: 'button[st-button], a[st-button]',
  host: {
    '[class]': 'hostClasses()',
  },
})
export class StButton {
  public readonly appearance = input<StButtonAppearance>('primary');
  /** `outline` — контур цвета appearance; `ghost` — без рамки (toolbar / toggle). */
  public readonly appearanceType = input<StButtonAppearanceType>('fill');
  public readonly size = input<StButtonSize>('m');
  /** Квадратная кнопка под одну иконку (`st-icon` внутри). */
  public readonly iconOnly = input(false, { transform: booleanAttribute });

  protected readonly hostClasses = computed(() => {
    const base =
      'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-st-control font-semibold transition '
      + 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 '
      + 'focus-visible:outline-st-border-focus disabled:pointer-events-none disabled:opacity-50';

    const sizeClass = this.sizeClasses();
    const appearanceClass = this.appearanceClasses();

    return `${base} ${sizeClass} ${appearanceClass}`;
  });

  private sizeClasses(): string {
    const mode: StButtonSizeMode = this.iconOnly()
      ? 'icon'
      : 'label';
    return ST_BUTTON_SIZE_CLASS[mode][this.size()];
  }

  private appearanceClasses(): string {
    return ST_BUTTON_APPEARANCE_CLASS[this.appearance()][this.appearanceType()](this.iconOnly());
  }
}
