import type { NodeManifest } from '@patchable/spec';

const signal = { type: 'sig' } as const;
const gate = { type: 'sig', gate: true } as const;
const half = { type: 'value', default: 0.5, min: 0, max: 1 } as const;
const none = { type: 'value', default: 0, min: 0, max: 1 } as const;

/**
 * Plays many small pieces of a sound at once, after Mutable Instruments' Clouds.
 * The sound is the last eight seconds of `left` and `right`, which `freeze` holds
 * still, or one picked from the library on its `menu`.
 *
 * `position` is where pieces are taken from (in live input, how far back), `size`
 * how long they are, `tune` and `pitch` (1 per octave) how fast they play.
 * `density` is none in the middle: above it pieces start at random, below it at
 * even times, and more of them the further out; each rise of `trigger` starts
 * one besides. `texture` shapes them from hard edged to smooth. `spread` places
 * them across left and right, `feedback` takes what comes out back in, `reverb`
 * adds a room and `blend` goes from the dry input to the pieces. `view` draws the
 * sound with a mark for each piece.
 */
export const granular = {
  type: 'granular',
  draw: 80,
  inputs: {
    left: signal,
    right: signal,
    trigger: gate,
    freeze: gate,
    pitch: signal,
    positionCv: signal,
    sizeCv: signal,
    densityCv: signal,
    textureCv: signal,
    blendCv: signal,
    position: half,
    size: half,
    tune: { type: 'value', default: 0, min: -24, max: 24 },
    density: { type: 'value', default: 0.5, min: -1, max: 1 },
    texture: half,
    blend: half,
    spread: half,
    feedback: none,
    reverb: none,
  },
  outputs: { outLeft: signal, outRight: signal, view: { type: 'view' }, menu: { type: 'view' } },
} as const satisfies NodeManifest;
