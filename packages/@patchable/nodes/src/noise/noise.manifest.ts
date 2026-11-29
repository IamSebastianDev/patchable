import type { NodeManifest } from '@patchable/spec';

/** White noise at full scale, and pink, which has less of the higher octaves. */
export const noise = {
  type: 'noise',
  draw: 10,
  inputs: {},
  outputs: { out: { type: 'sig' }, pink: { type: 'sig' } },
} as const satisfies NodeManifest;
