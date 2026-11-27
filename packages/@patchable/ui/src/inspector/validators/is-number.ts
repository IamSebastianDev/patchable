import { createValidator } from '@grainular/forms';

/**
 * A number input holds `null` while it has no number. The library's `required`
 * cannot be used for this, as it also rejects `0`.
 */
export const isNumber = createValidator<Record<string, unknown>, number | null>(
  (control, setError, clearError) => (control.value() === null ? setError() : clearError()),
);
