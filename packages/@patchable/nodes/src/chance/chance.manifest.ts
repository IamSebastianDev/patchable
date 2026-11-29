import type { NodeManifest } from '@patchable/spec';

const out = { type: 'sig' } as const;

/**
 * Chance that may come round again. At each rise of `clock` it moves a step along
 * a loop `length` long, and puts out four values from 0 to 1, each held until the
 * next. With `repeat` at 0 every step is new; at 1 the loop comes round as it
 * was; in between, `repeat` is the chance that a step keeps what it had. `reset`
 * goes back to the first step.
 */
export const chance = {
  type: 'chance',
  draw: 8,
  inputs: {
    clock: { type: 'sig', gate: true },
    reset: { type: 'sig', gate: true },
    length: { type: 'value', cv: true, default: 8, min: 1, max: 16 },
    repeat: { type: 'value', cv: true, default: 0, min: 0, max: 1 },
  },
  outputs: { a: out, b: out, c: out, d: out },
} as const satisfies NodeManifest;
