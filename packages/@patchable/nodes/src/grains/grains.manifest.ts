import type { NodeManifest } from '@patchable/spec';

const signal = { type: 'sig' } as const;
const half = { type: 'value', default: 0.5, min: 0, max: 1 } as const;

/**
 * Plays the sound wired to it as many short pieces: each rise of `trigger` starts
 * one, so that a `scatter` makes a cloud of them. `position` is where pieces are
 * taken from (in a live sound, how far back), `size` how long they are, from a
 * hundredth of a second to a second, `tune` and `pitch` (1 per octave) how fast
 * they play, `texture` their shape from hard edged to smooth, and `spread` how far
 * across left and right they are placed, which `spreadCv`
 * adds to.
 */
export const grains = {
  type: 'grains',
  draw: 40,
  inputs: {
    sound: { type: 'sound' },
    trigger: { type: 'sig', gate: true },
    pitch: signal,
    positionCv: signal,
    sizeCv: signal,
    textureCv: signal,
    spreadCv: signal,
    position: half,
    size: half,
    tune: { type: 'value', default: 0, min: -24, max: 24 },
    texture: half,
    spread: half,
  },
  outputs: { left: signal, right: signal },
} as const satisfies NodeManifest;
