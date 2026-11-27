import type { NodeManifest } from '@patchable/spec';

/** Holds back whatever is louder than `threshold`, in dB below full scale. */
export const limiter = {
  type: 'limiter',
  draw: 10,
  inputs: {
    in: { type: 'sig' },
    threshold: { type: 'param', default: -12, min: -60, max: 0 },
    release: { type: 'param', default: 0.25, min: 0, max: 1 },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
