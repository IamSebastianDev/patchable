import type { NodeManifest } from '@patchable/spec';

export const gain = {
  type: 'gain',
  inputs: {
    in: { type: 'sig' },
    gain: { type: 'param', default: 1 },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
