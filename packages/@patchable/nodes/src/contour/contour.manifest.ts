import type { NodeManifest } from '@patchable/spec';

const signal = { type: 'sig' } as const;
const gate = { type: 'sig', gate: true } as const;
const seconds = { type: 'value', cv: true, min: 0.0004, max: 20 } as const;

/** How the gate is heeded, in the order a switch steps through them. */
const modes = ['gate', 'trig'] as const;

/**
 * An envelope with voltage control over every stage, from 0 to 1. `attack`,
 * `decay` and `release` are seconds, which their CVs stretch (1 takes 3 ms to
 * 10 s) or shorten; `sustain` is a level, which its CV adds to. With none of it,
 * the stage is skipped; with all of it, the decay is. `shape` bends the stages
 * from straight to curved.
 *
 * In `gate` mode the release starts whenever the gate falls. In `trig` mode an
 * attack always completes first. `trigger` pulses as each stage begins, and each
 * stage has a gate of its own that is up while it lasts.
 */
export const contour = {
  type: 'contour',
  draw: 20,
  inputs: {
    gate,
    attackCv: signal,
    decayCv: signal,
    sustainCv: signal,
    releaseCv: signal,
    attack: { ...seconds, default: 0.01 },
    decay: { ...seconds, default: 0.3 },
    sustain: { type: 'value', cv: true, default: 0.6, min: 0, max: 1 },
    release: { ...seconds, default: 0.5 },
    shape: { type: 'value', cv: true, default: 0.5, min: 0, max: 1 },
    mode: { type: 'enum', options: modes, default: 'gate' },
  },
  outputs: {
    out: signal,
    trigger: gate,
    attackGate: gate,
    decayGate: gate,
    sustainGate: gate,
    releaseGate: gate,
  },
} as const satisfies NodeManifest;
