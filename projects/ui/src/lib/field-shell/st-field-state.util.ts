import { computed, inject, type Signal } from '@angular/core';
import type { FieldState, FieldTree, ValidationError } from '@angular/forms/signals';
import { StI18n } from '@snap-tech/i18n';

import { ST_KIT_I18N_KEYS } from '../i18n/kit-i18n.keys';
import type { StFieldFeedback } from '../text-field/st-field-feedback.types';
import { normalizeFieldMessage, type StFieldMessageInput } from '../text-field/st-field-message.util';

export interface StFieldState<T> {
  readonly state: Signal<FieldState<T>>;
  readonly value: Signal<T>;
  readonly setValue: (next: T) => void;
  readonly required: Signal<boolean>;
  readonly touchedInvalid: Signal<boolean>;
  readonly feedback: Signal<StFieldFeedback | null>;
}

/**
 * State shared by form controls built on `st-field-shell`: required flag and the feedback to show.
 * A blocking validation error of a touched field wins over the optional external `message`.
 * Call from an injection context (field initializer).
 */
export const createFieldState = <T>(
  field: Signal<FieldTree<T>>,
  message?: Signal<StFieldMessageInput>
): StFieldState<T> => {
  const i18n = inject(StI18n);

  const state = computed(() => field()() as FieldState<T>);

  const formatError = (error: ValidationError | undefined): string | null =>
    error
      ? error.message || i18n.instant(ST_KIT_I18N_KEYS.textField.invalidValue)
      : null;

  const touchedInvalid = computed(() => state().touched() && state().invalid());

  const feedback = computed((): StFieldFeedback | null => {
    let result: StFieldFeedback | null = normalizeFieldMessage(message?.());
    if (touchedInvalid()) {
      const text = formatError(state().errors()[0]);
      if (text) {
        result = { kind: 'danger', message: text };
      }
    }
    return result;
  });

  const value = computed(() => state().value());
  const setValue = (next: T): void => state().value.set(next);

  return {
    state,
    value,
    setValue,
    required: computed(() => state().required()),
    touchedInvalid,
    feedback,
  };
};
