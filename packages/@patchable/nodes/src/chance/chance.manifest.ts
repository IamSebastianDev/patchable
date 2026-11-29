import type { NodeManifest } from '@patchable/spec';

const out = { type: 'sig' } as const;
const gate = { type: 'sig', gate: true } as const;

/**
 * Chance that may come round again. At each rise of `clock` it throws four values
 * from 0 to 1, each held until the next; once `lead` has pulsed, it goes by that
 * instead, until it has been still for two seconds. `deja` up to the middle is the
 * chance that a step of a loop `length` long keeps what it had; at the middle the
 * loop comes round as it was, and past it its steps are more and more taken in any
 * order. With `looped` off all is new. `reset` goes back to the first step.
 */
export const chance = {
  type: 'chance',
  draw: 4,
  inputs: {
    clock: gate,
    lead: gate,
    reset: gate,
    length: { type: 'value', cv: true, default: 8, min: 1, max: 16 },
    deja: { type: 'value', cv: true, default: 0, min: 0, max: 1 },
    looped: { type: 'value', cv: true, default: 1, min: 0, max: 1 },
  },
  outputs: { a: out, b: out, c: out, d: out },
} as const satisfies NodeManifest;
