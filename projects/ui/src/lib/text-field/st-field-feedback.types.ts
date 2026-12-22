/**
 * Visual severity for field feedback (popover, icon, border).
 * Not the same as form validity: `danger` is styling only; blocking comes from `field().invalid()`.
 */
export type StFieldFeedbackKind = 'info' | 'success' | 'warning' | 'danger';

export interface StFieldFeedback {
  readonly message: string;
  readonly kind: StFieldFeedbackKind;
}
