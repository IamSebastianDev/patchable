import type { NodeManifest } from '@patchable/spec';

const step = { type: 'value', cv: true, default: 0, min: 0, max: 48 } as const;
const gate = { type: 'sig', gate: true } as const;

/**
 * Four of a sequence, the first being step number `from`. While `position` is on
 * one of them, `cv` is its pitch in semitones, 1 per octave, `gate` follows
 * `pulse` unless its `on` is off (it is on where nothing is wired), and its lamp is
 * lit. Elsewhere all are silent, so several can feed the same place.
 */
export const steps = {
  type: 'steps',
  draw: 5,
  inputs: {
    position: { type: 'sig' },
    pulse: gate,
    from: { type: 'value', cv: true, default: 1, min: 1, max: 13 },
    step1: step,
    step2: step,
    step3: step,
    step4: step,
    on1: gate,
    on2: gate,
    on3: gate,
    on4: gate,
  },
  outputs: { cv: { type: 'sig' }, gate, lamp1: gate, lamp2: gate, lamp3: gate, lamp4: gate },
} as const satisfies NodeManifest;
