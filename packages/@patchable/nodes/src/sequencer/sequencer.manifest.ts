import type { NodeManifest } from '@patchable/spec';

const step = { type: 'value', default: 0, min: 0, max: 48 } as const;
const gate = { type: 'sig', gate: true } as const;

/** The scales a step can be snapped to. */
export const SCALES = ['chr', 'maj', 'min', 'pen'] as const;

/**
 * Up to eight pitches, one after another, at its own `tempo` in beats a minute (a
 * step is a sixteenth), or at each rising edge of `clock` while there are any.
 * `run` stops it while off, `reset` goes back to the first step, and `on1` to
 * `on8` mute their step while off; each is on where nothing is wired to it.
 * Steps are semitones snapped to `scale`; `cv` is 1 per octave. `gate` lasts
 * `gateLength` of a step, or as long as the clock is on. `lamp1` to `lamp8` say
 * which step it is.
 */
export const sequencer = {
  type: 'sequencer',
  draw: 20,
  inputs: {
    clock: gate,
    reset: gate,
    run: gate,
    on1: gate,
    on2: gate,
    on3: gate,
    on4: gate,
    on5: gate,
    on6: gate,
    on7: gate,
    on8: gate,
    length: { type: 'value', default: 8, min: 1, max: 8 },
    tempo: { type: 'value', default: 120, min: 20, max: 300 },
    gateLength: { type: 'value', default: 0.5, min: 0.05, max: 1 },
    scale: { type: 'enum', options: SCALES, default: 'chr' },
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
    gate,
    lamp1: gate,
    lamp2: gate,
    lamp3: gate,
    lamp4: gate,
    lamp5: gate,
    lamp6: gate,
    lamp7: gate,
    lamp8: gate,
  },
} as const satisfies NodeManifest;
