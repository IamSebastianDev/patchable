import type { NodeManifest } from '@patchable/spec';

const signal = { type: 'sig' } as const;

/**
 * A wave for moving things, up to 1000 Hz, though not band-limited. Its `shape` goes from a sine at 0 through a triangle and a rising
 * ramp to a square at 1. All four start at zero on the way up. `frequency` is in
 * Hz, and each 1 at `octaveCv` doubles it. `reset` starts the wave over. `out`
 * swings from -1 to 1, `positive` is the same from 0 to 1.
 */
export const lfo = {
  type: 'lfo',
  draw: 10,
  inputs: {
    reset: { type: 'sig', gate: true },
    octaveCv: signal,
    frequency: { type: 'value', cv: true, default: 1, min: 0.01, max: 1000 },
    shape: { type: 'value', cv: true, default: 0, min: 0, max: 1 },
  },
  outputs: { out: signal, positive: signal },
} as const satisfies NodeManifest;
