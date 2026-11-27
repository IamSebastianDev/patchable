import type { Issue } from '@patchable/spec';

/**
 * A plain `Error` carrying the validator's issues. The name is what tells it
 * apart, so there is no class to inherit from.
 */
export const createSpecError = (issues: readonly Issue[]) => {
  const summary = issues.map(({ message }) => message).join(' ');

  return Object.assign(new Error(`Invalid module spec: ${summary}`), {
    name: 'SpecError',
    issues,
  });
};
