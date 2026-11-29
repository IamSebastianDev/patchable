import type { NodeManifest } from '@patchable/spec';

const signal = { type: 'sig' } as const;

/** Blends from `a`, with `mix` at 0, to `b`, at 1. `mixCv` adds to `mix`. */
export const crossfade = {
  type: 'crossfade',
  draw: 2,
  inputs: {
    a: signal,
    b: signal,
    mixCv: signal,
    mix: { type: 'value', cv: true, default: 0.5, min: 0, max: 1 },
  },
  outputs: { out: signal },
} as const satisfies NodeManifest;
