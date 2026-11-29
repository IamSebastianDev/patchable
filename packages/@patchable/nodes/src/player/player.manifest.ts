import type { NodeManifest } from '@patchable/spec';

const signal = { type: 'sig' } as const;

/** Which way a sound is played, in the order a switch steps through them. */
const modes = ['once', 'loop', 'reverse'] as const;

/**
 * Plays the sound wired to it. Each rise of `trigger` plays the part from
 * `start`, a share of the whole, and `length` long; `startCv` moves the start.
 * `once` and `reverse` play it to its end, `loop` goes round while the trigger is
 * up. `pitch` is 1 per octave on top of `tune`, in semitones.
 */
export const player = {
  type: 'player',
  draw: 20,
  inputs: {
    sound: { type: 'sound' },
    trigger: { type: 'sig', gate: true },
    pitch: signal,
    startCv: signal,
    start: { type: 'value', cv: true, default: 0, min: 0, max: 1 },
    length: { type: 'value', cv: true, default: 1, min: 0, max: 1 },
    tune: { type: 'value', cv: true, default: 0, min: -36, max: 36 },
    mode: { type: 'enum', options: modes, default: 'once' },
  },
  outputs: { left: signal, right: signal },
} as const satisfies NodeManifest;
