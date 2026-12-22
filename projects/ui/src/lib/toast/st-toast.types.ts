export type StToastKind = 'error' | 'info' | 'success' | 'warning';

export interface StToastMessage {
  readonly id: string;
  readonly kind: StToastKind;
  readonly title: string | null;
  readonly message: string;
  readonly durationMs: number;
}

export interface StToastShowOptions {
  readonly kind?: StToastKind;
  readonly title?: string | null;
  readonly message: string;
  readonly durationMs?: number;
}
