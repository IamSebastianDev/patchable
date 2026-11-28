import type { ModuleSpec } from '@patchable/spec';

const SUPPORTED: ReadonlySet<string> = new Set([
  'button',
  'display',
  'knob',
  'slider',
  'jack',
  'led',
  'meter',
  'switch',
  'decal',
  'image',
  'label',
]);

/**
 * The runtime is being built slice by slice. A valid spec that needs more than
 * it can do is refused up front, rather than played with parts missing.
 */
export const assertSupported = ({ controls }: ModuleSpec) => {
  const unsupported = controls.find(({ kind }) => !SUPPORTED.has(kind));

  if (unsupported) {
    const { id, kind } = unsupported;
    throw new Error(`Control "${id}": a ${kind} is not supported yet.`);
  }
};
