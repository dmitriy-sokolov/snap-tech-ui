import type { StFieldFeedback, StFieldFeedbackKind } from './st-field-feedback.types';

export type StFieldMessageInput = string | StFieldFeedback | null | undefined;

export const fieldMessage = (
  message: string,
  kind: StFieldFeedbackKind = 'info'
): StFieldFeedback => ({
  kind,
  message,
});

export const normalizeFieldMessage = (input: StFieldMessageInput): StFieldFeedback | null => {
  let result: StFieldFeedback | null = null;
  if (input != null) {
    if (typeof input === 'string') {
      const text = input.trim();
      if (text) {
        result = { kind: 'info', message: text };
      }
    } else {
      const text = input.message.trim();
      if (text) {
        result = { kind: input.kind, message: text };
      }
    }
  }
  return result;
};
