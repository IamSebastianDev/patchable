import type { NodeManifest } from '@patchable/spec';

const signal = { type: 'sig' } as const;
const gate = { type: 'sig', gate: true } as const;

/**
 * Picks one of a few things by button, and remembers which with the rack. There
 * are `banks` lists of `count` each, one per button: each rise of `a` or `b` steps
 * on through its own list, or, coming from the other, goes back to where it was.
 * Each rise of `back` steps the other way through the list it is on.
 * `cv` steps on from there, `count` per unit. `out` is the number picked, from 0,
 * the second list following the first. `lamp1` to `lamp8` light the place in the
 * list: 1 in the first, and -1 in the second, for a lamp of two colours.
 */
export const chooser = {
  type: 'chooser',
  draw: 2,
  inputs: {
    a: gate,
    b: gate,
    cv: signal,
    back: gate,
    count: { type: 'value', default: 8, min: 1, max: 8 },
    banks: { type: 'value', default: 1, min: 1, max: 2 },
  },
  outputs: {
    out: signal,
    lamp1: signal,
    lamp2: signal,
    lamp3: signal,
    lamp4: signal,
    lamp5: signal,
    lamp6: signal,
    lamp7: signal,
    lamp8: signal,
  },
} as const satisfies NodeManifest;
