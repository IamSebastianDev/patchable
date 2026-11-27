import type { NodeManifest } from '@patchable/spec';

/** White noise at full scale. */
export const noise = {
  type: 'noise',
  draw: 10,
  inputs: {},
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
