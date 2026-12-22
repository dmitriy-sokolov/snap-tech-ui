import type { EnvironmentProviders } from '@angular/core';
import { provideStI18nScope, type StLang } from '@snap-tech/i18n';

export const ST_KIT_I18N_SCOPE = 'kit';

/** Languages shipped with kit JSON under `projects/ui/i18n/kit/`. */
export const ST_KIT_I18N_DEFAULT_LANG: StLang = 'ru';
export const ST_KIT_I18N_SUPPORTED_LANGS: readonly StLang[] = ['ru'];

export interface StKitI18nOptions {
  /** Fallback when shell requests a language this scope does not support (e.g. `de` → `en`). */
  readonly defaultLang?: StLang;
  /** App may extend (e.g. add `de` after placing `assets/i18n/kit/de.json`). */
  readonly supportedLangs?: readonly StLang[];
}

/**
 * Registers scope `kit` (`assets/i18n/kit/{lang}.json`).
 * Call explicitly in shell bootstrap next to `provideStI18n` / `provideStToast`.
 */
export const provideStKitI18n = (options?: StKitI18nOptions): EnvironmentProviders =>
  provideStI18nScope({
    id: ST_KIT_I18N_SCOPE,
    defaultLang: options?.defaultLang ?? ST_KIT_I18N_DEFAULT_LANG,
    supportedLangs: options?.supportedLangs ?? ST_KIT_I18N_SUPPORTED_LANGS,
  });
