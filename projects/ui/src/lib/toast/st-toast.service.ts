import { inject, Injectable, signal } from '@angular/core';
import { StI18n } from '@snap-tech/i18n';

import { ST_KIT_I18N_KEYS } from '../i18n/kit-i18n.keys';
import type { StToastKind, StToastMessage, StToastShowOptions } from './st-toast.types';
import { ensureStToastHostMounted } from './st-toast-host.registry';

const MAX_VISIBLE = 5;
const DEFAULT_DURATION_MS: Record<StToastKind, number> = {
  error: 8_000,
  info: 5_000,
  success: 5_000,
  warning: 6_000,
};

let nextToastId = 0;

@Injectable()
export class StToastService {
  private readonly i18n = inject(StI18n);

  public readonly messages = signal<readonly StToastMessage[]>([]);
  /** Bumped on each push so the host can re-show the popover (top layer). */
  public readonly layerTick = signal(0);

  public show(options: StToastShowOptions): void {
    ensureStToastHostMounted();

    const kind = options.kind ?? 'info';
    const durationMs = options.durationMs ?? DEFAULT_DURATION_MS[kind];
    const id = `st-toast-${++nextToastId}`;
    const item: StToastMessage = {
      id,
      kind,
      title: options.title ?? null,
      message: options.message,
      durationMs,
    };

    this.messages.update((current) => [...current, item].slice(-MAX_VISIBLE));
    this.layerTick.update((value) => value + 1);

    globalThis.setTimeout(() => this.dismiss(id), durationMs);
  }

  public error(message: string, title: string | null = null): void {
    const resolvedTitle =
      title ?? this.i18n.instant(ST_KIT_I18N_KEYS.toast.errorTitle);
    this.show({ kind: 'error', message, title: resolvedTitle });
  }

  public info(message: string, title: string | null = null): void {
    this.show({ kind: 'info', message, title });
  }

  public success(message: string, title: string | null = null): void {
    this.show({ kind: 'success', message, title });
  }

  public warning(message: string, title: string | null = null): void {
    this.show({ kind: 'warning', message, title });
  }

  public dismiss(id: string): void {
    this.messages.update((current) => current.filter((item) => item.id !== id));
  }
}
