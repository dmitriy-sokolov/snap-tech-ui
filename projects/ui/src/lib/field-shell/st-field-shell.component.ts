import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  input,
} from '@angular/core';

import { StKitIcon } from '../icon/st-kit-icon.component';
import { StPopover } from '../popover/st-popover.component';
import { StPopoverTrigger } from '../popover/st-popover-trigger.directive';
import type { StFieldFeedback, StFieldFeedbackKind } from '../text-field/st-field-feedback.types';
import { StFieldActions } from './st-field-actions.directive';
import { StFieldFooter } from './st-field-footer.directive';
import { StFieldLeading } from './st-field-leading.directive';

export type StFieldShellSize = 's' | 'm';
/** `line` — single-line box (label centred until floated); `area` — multi-line box (label stays at the top). */
export type StFieldShellLayout = 'line' | 'area';

const FEEDBACK_ICON_NAME: Record<StFieldFeedbackKind, 'circle-info' | 'circle-exclamation'> = {
  info: 'circle-info',
  success: 'circle-info',
  warning: 'circle-exclamation',
  danger: 'circle-exclamation',
};

const FEEDBACK_ICON_CLASS: Record<StFieldFeedbackKind, string> = {
  info: 'text-st-status-info',
  success: 'text-st-status-success',
  warning: 'text-st-status-warning',
  danger: 'text-st-status-alarm',
};

const EMPHASIS_BORDER_KINDS: readonly StFieldFeedbackKind[] = ['danger', 'warning'];

/** Id of the visually hidden feedback text; controls point `aria-describedby` at it. */
export const stFieldFeedbackId = (controlId: string): string => `${controlId}-feedback`;

/**
 * Common frame of form controls: bordered box, floating label, required asterisk and feedback
 * (icon button with popover + hidden text for assistive tech).
 *
 * Content: the control (default slot), optional `[stFieldLeading]`, trailing `[stFieldActions]`,
 * and optional footer `[stFieldFooter]`.
 */
@Component({
  selector: 'st-field-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StKitIcon, StPopover, StPopoverTrigger],
  host: { class: 'block w-full min-w-0' },
  templateUrl: './st-field-shell.component.html',
})
export class StFieldShell {
  public readonly label = input.required<string>();
  /** Id of the control the label points at. */
  public readonly controlId = input.required<string>();
  /** Label is moved up: the control has a value or is focused. */
  public readonly floated = input(false);
  public readonly required = input(false);
  public readonly size = input<StFieldShellSize>('m');
  public readonly layout = input<StFieldShellLayout>('line');
  /** When false, the label stays available to assistive tech and the box is a single line. */
  public readonly labelVisible = input(true);
  public readonly feedback = input<StFieldFeedback | null>(null);

  /** Size for `st-kit-icon` inside trailing buttons. */
  public readonly iconSize = computed(() => (this.size() === 'm' ? 'l' : 'm'));

  /** CSS anchor name of the box: dropdown panels position themselves against it. */
  public readonly anchorName = computed(() => `--st-field-${this.controlId()}`);

  private readonly leading = contentChildren(StFieldLeading);
  private readonly actions = contentChildren(StFieldActions);
  private readonly footer = contentChildren(StFieldFooter);

  protected readonly hasLeading = computed(() => this.leading().length > 0);
  protected readonly hasActions = computed(() => this.actions().length > 0);
  protected readonly hasFooter = computed(() => this.footer().length > 0);
  protected readonly hasTrailing = computed(
    () => this.hasActions() || this.feedback() !== null
  );

  protected readonly feedbackId = computed(() => stFieldFeedbackId(this.controlId()));
  protected readonly feedbackPopoverId = computed(() => `${this.controlId()}-feedback-popover`);

  protected readonly isLine = computed(() => this.layout() === 'line');
  private readonly compact = computed(() => this.isLine() && !this.labelVisible());

  protected readonly emphasisBorder = computed(() => {
    const kind = this.feedback()?.kind;
    return kind !== undefined && EMPHASIS_BORDER_KINDS.includes(kind);
  });

  protected readonly boxClass = computed(() => {
    let sizeClass = '';
    if (this.compact()) {
      sizeClass = this.size() === 'm' ? 'min-h-10' : 'min-h-8';
    } else if (this.isLine()) {
      sizeClass = this.size() === 'm' ? 'min-h-12' : 'min-h-10';
    }
    return sizeClass;
  });

  protected readonly rowClass = computed(() => {
    const base = 'st-field-shell__row';
    let suffix = '';
    if (!this.isLine()) {
      suffix = ' st-field-shell__row--area';
    } else if (this.compact()) {
      suffix = ' py-1';
    }
    return `${base}${suffix}`;
  });

  protected readonly mainClass = computed(() => {
    const base = 'st-field-shell__main';
    let layout: string;
    if (!this.isLine()) {
      layout = this.hasFooter() ? ' pt-6 pb-6' : ' pt-6 pb-2';
    } else if (this.compact()) {
      layout = ' flex min-h-0 min-w-0 items-center';
    } else {
      layout = this.size() === 'm' ? ' pt-[1.375rem] pb-1.5' : ' pt-4 pb-1';
    }
    return `${base}${layout}`;
  });

  protected readonly labelClass = computed(() => {
    const floated = this.floated();
    let position: string;
    if (floated) {
      position = this.size() === 'm' ? 'top-1 text-xs' : 'top-0.5 text-xs';
    } else if (this.isLine()) {
      position = 'top-1/2 -translate-y-1/2 text-sm';
    } else {
      position = 'top-3.5 text-sm';
    }
    const visible =
      'absolute left-0 right-0 truncate text-st-text-tertiary transition-all duration-150 select-none';
    const pointerEvents = this.isLine() ? ' pointer-events-none' : '';
    return this.labelVisible()
      ? `${visible} ${position}${pointerEvents}`
      : 'sr-only';
  });

  protected readonly feedbackButtonClass = computed(() => {
    const kind = this.feedback()?.kind ?? 'info';
    const square = this.size() === 'm' ? 'size-7' : 'size-6';
    return (
      `inline-flex ${square} shrink-0 items-center justify-center rounded-st-control outline-none `
      + `hover:bg-st-button-ghost-hover focus-visible:ring-2 focus-visible:ring-st-form-active/40 ${
        FEEDBACK_ICON_CLASS[kind]}`
    );
  });

  protected readonly feedbackIconName = computed(
    () => FEEDBACK_ICON_NAME[this.feedback()?.kind ?? 'info']
  );
}
