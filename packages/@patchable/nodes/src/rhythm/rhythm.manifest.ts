import type { NodeManifest } from '@patchable/spec';

const gate = { type: 'sig', gate: true } as const;
const share = { type: 'value', cv: true, min: 0, max: 1 } as const;
const third = { type: 'value', cv: true, min: 0, max: 2 } as const;

/**
 * A clock and two rhythms of chance around it. `t2` is the clock: `rate` beats a
 * minute, with `pitch` 1 per doubling, or `clock` once that pulses. `range` is 0
 * for as it is, 1 four times that, 2 a quarter. `jitter` moves each beat off its
 * time without losing the tempo. `model` says what `t1` and `t3` do: 0 each beat
 * goes to one of them by a coin that `bias` weighs; 1 they run faster and slower
 * than the clock by ratios picked by chance; 2 they play like a kick and a snare,
 * `bias` leaning to the snare. What is picked comes round again as `deja`,
 * `length` and `looped` say, as in `chance`.
 */
export const rhythm = {
  type: 'rhythm',
  draw: 15,
  inputs: {
    clock: gate,
    reset: gate,
    pitch: { type: 'sig' },
    rate: { type: 'value', cv: true, default: 120, min: 15, max: 960 },
    range: { ...third, default: 0 },
    jitter: { ...share, default: 0 },
    bias: { ...share, default: 0.5 },
    model: { ...third, default: 0 },
    deja: { ...share, default: 0 },
    looped: { ...share, default: 1 },
    length: { type: 'value', cv: true, default: 8, min: 1, max: 16 },
  },
  outputs: { t1: gate, t2: gate, t3: gate },
} as const satisfies NodeManifest;
