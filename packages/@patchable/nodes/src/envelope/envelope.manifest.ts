import type { NodeManifest } from '@patchable/spec';

/**
 * Turns a gate into a shape: up over `attack`, down over `decay` to `sustain`
 * while the gate is on, and away over `release` once it is off. Times are in
 * seconds; it puts out 0 to 1.
 */
export const envelope = {
  type: 'envelope',
  draw: 10,
  inputs: {
    gate: { type: 'sig', gate: true },
    attack: { type: 'value', cv: true, default: 0.01, min: 0.001, max: 10 },
    decay: { type: 'value', cv: true, default: 0.2, min: 0.001, max: 10 },
    sustain: { type: 'value', cv: true, default: 0.5, min: 0, max: 1 },
    release: { type: 'value', cv: true, default: 0.3, min: 0.001, max: 10 },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
