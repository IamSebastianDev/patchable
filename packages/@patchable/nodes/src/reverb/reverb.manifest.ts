import type { NodeManifest } from '@patchable/spec';

/** A room: `decay` is the seconds its tail takes, `mix` how much of it is heard. */
export const reverb = {
  type: 'reverb',
  draw: 20,
  inputs: {
    in: { type: 'sig' },
    decay: { type: 'value', default: 2, min: 0.1, max: 8 },
    mix: { type: 'value', cv: true, default: 0.35, min: 0, max: 1 },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
