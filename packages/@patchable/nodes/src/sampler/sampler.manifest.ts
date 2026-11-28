import type { NodeManifest } from '@patchable/spec';

const signal = { type: 'sig' } as const;
const gate = { type: 'sig', gate: true } as const;

/** Which way a sound is played, in the order a switch steps through them. */
const modes = ['once', 'loop', 'reverse'] as const;

/**
 * Plays a sound from the library. Each rise of `trigger` plays the part from
 * `start`, a share of the whole, and `length` long; `startCv` moves the start.
 * `once` and `reverse` play it to its end, `loop` goes round while the trigger is
 * up. `pitch` is 1 per octave on top of `tune`, in semitones. While `record` is
 * up, `in` is recorded, and becomes the sound when it falls. `view` is the
 * waveform, and `menu` picks the sound on a display.
 */
export const sampler = {
  type: 'sampler',
  draw: 40,
  inputs: {
    trigger: gate,
    pitch: signal,
    startCv: signal,
    in: signal,
    record: gate,
    start: { type: 'value', default: 0, min: 0, max: 1 },
    length: { type: 'value', default: 1, min: 0, max: 1 },
    tune: { type: 'value', default: 0, min: -36, max: 36 },
    mode: { type: 'enum', options: modes, default: 'once' },
  },
  outputs: { out: signal, view: { type: 'view' }, menu: { type: 'view' } },
} as const satisfies NodeManifest;
