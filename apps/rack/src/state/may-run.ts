import type { ModuleSpec } from '@patchable/spec';
import { approveCode } from '@patchable/ui';
import { unknownCode } from '../share/unknown-code.js';
import { editor } from './editor.js';
import { knownSpecs } from './spec-of.js';

/**
 * Whether modules from elsewhere may be taken in: at once where they bring no
 * code that is new here, and otherwise only once that code is allowed.
 */
export const mayRun = async (brought: readonly ModuleSpec[]) => {
  // What is open in the workshop is here already, saved or not.
  const code = unknownCode(brought, [...knownSpecs(), editor.spec()]);

  return code.length === 0 || approveCode(code);
};
