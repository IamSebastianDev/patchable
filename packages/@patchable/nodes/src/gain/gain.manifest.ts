import type { NodeManifest } from '@patchable/spec';

export const gain = {
  type: 'gain',
  draw: 10,
  inputs: {
    in: { type: 'sig' },
    gain: { type: 'param', default: 1 },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
