import { manifests } from '@patchable/nodes';
import { createValidator, type Issue, upgradeSpec } from '@patchable/spec';

const validate = createValidator(manifests);

const unreadable = (message: string): Issue => ({
  severity: 'error',
  code: 'shape',
  path: '',
  message,
});

/**
 * The boundary for module files: what comes back as `spec` can be trusted. A file
 * that is not a valid module is refused with the reasons.
 */
export const readModule = (text: string) => {
  try {
    const result = validate(upgradeSpec(JSON.parse(text)));

    return result.ok
      ? { spec: result.spec, issues: result.issues }
      : { spec: undefined, issues: result.issues };
  } catch (error) {
    return { spec: undefined, issues: [unreadable(`This is not JSON. ${String(error)}`)] };
  }
};
