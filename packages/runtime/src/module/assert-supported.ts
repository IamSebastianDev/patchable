import type { ModuleSpec } from '@patchable/spec';

/**
 * The runtime is being built slice by slice. A valid spec that needs more than
 * it can do is refused up front, rather than played with parts missing.
 */
export const assertSupported = ({ controls }: ModuleSpec) => {
  const unsupported = controls.find((control) => control.kind !== 'jack' || control.dir !== 'out');

  if (unsupported) {
    throw new Error(`Control "${unsupported.id}": only output jacks are supported so far.`);
  }
};
