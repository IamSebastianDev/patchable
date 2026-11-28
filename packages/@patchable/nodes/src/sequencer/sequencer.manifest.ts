import type { NodeManifest } from '@patchable/spec';

const step = { type: 'value', default: 0, min: 0, max: 48 } as const;
const lamp = { type: 'sig', gate: true } as const;

/**
 * Up to eight pitches, one after another. Each rising edge of `clock` moves on,
 * `reset` goes back to the first. Steps are set in semitones and snapped to them;
 * `cv` is 1 per octave, `gate` is on while the clock is, and `lamp1` to `lamp8`
 * say which step it is.
 */
export const sequencer = {
  type: 'sequencer',
  draw: 20,
  inputs: {
    clock: { type: 'sig', gate: true },
    reset: { type: 'sig', gate: true },
    length: { type: 'value', default: 8, min: 1, max: 8 },
    step1: step,
    step2: step,
    step3: step,
    step4: step,
    step5: step,
    step6: step,
    step7: step,
    step8: step,
  },
  outputs: {
    cv: { type: 'sig' },
    gate: lamp,
    lamp1: lamp,
    lamp2: lamp,
    lamp3: lamp,
    lamp4: lamp,
    lamp5: lamp,
    lamp6: lamp,
    lamp7: lamp,
    lamp8: lamp,
  },
} as const satisfies NodeManifest;
