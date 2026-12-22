export interface StListboxOption<T> {
  readonly value: T;
  readonly label: string;
  /** Secondary muted line under the label. */
  readonly description?: string;
  readonly disabled?: boolean;
}
