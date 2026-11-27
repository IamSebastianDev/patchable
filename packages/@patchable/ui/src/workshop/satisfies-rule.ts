import { createValidator } from '@grainular/forms';
import type { Rule } from '@patchable/editor';

/** Lets the editor's rules, which know nothing of forms, validate a control. */
export const satisfiesRule = createValidator<{ passes: Rule['passes'] }, string>(
  (control, setError, clearError, { passes }) =>
    passes(control.value()) ? clearError() : setError(),
);
