import { manifests } from '@patchable/nodes';
import { createValidator } from '@patchable/spec';
import { createSpecError } from './create-spec-error.js';

const validate = createValidator(manifests);

/** The runtime's boundary: what comes out of here is not checked again. */
export const parseSpec = (input: unknown) => {
  const result = validate(input);
  if (!result.ok) throw createSpecError(result.issues);

  return result.spec;
};
