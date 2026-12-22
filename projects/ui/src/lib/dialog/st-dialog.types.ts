export interface StConfirmOptions {
  readonly title: string;
  readonly message: string;
  /** Defaults to `kit.dialog.confirm`. */
  readonly confirmLabel?: string;
  /** Defaults to `kit.dialog.cancel`. */
  readonly cancelLabel?: string;
  /** Destructive action: the confirm button is red. */
  readonly danger?: boolean;
}
