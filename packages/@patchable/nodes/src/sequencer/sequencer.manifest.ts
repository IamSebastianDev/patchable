import type { NodeManifest } from '@patchable/spec';

const gate = { type: 'sig', gate: true } as const;

/**
 * Counts steps: at its own `tempo` in beats a minute (`ticks` steps to a beat), or
 * at each rising edge of `clock` while there are any. `run` stops it while off,
 * and is on where nothing is wired to it; `reset` goes back to the first step.
 * `position` is the step it is on, from 0, and -1 before the first; `gate` lasts
 * `gateLength` of a step, or as long as the clock is on. `swing` holds back every
 * second step of its own clock, up to three quarters of the time the two share, and
 * `double` pulses twice in each of its steps; with an outside clock it is the same
 * as `gate`. What the steps hold is up to `steps`.
 */
export const sequencer = {
  type: 'sequencer',
  draw: 10,
  inputs: {
    clock: gate,
    reset: gate,
    run: gate,
    length: { type: 'value', cv: true, default: 8, min: 1, max: 64 },
    ticks: { type: 'value', cv: true, default: 4, min: 1, max: 8 },
    tempo: { type: 'value', cv: true, default: 120, min: 20, max: 300 },
    gateLength: { type: 'value', cv: true, default: 0.5, min: 0.05, max: 1 },
    swing: { type: 'value', cv: true, default: 0, min: 0, max: 1 },
  },
  outputs: { position: { type: 'sig' }, gate, double: gate },
} as const satisfies NodeManifest;
