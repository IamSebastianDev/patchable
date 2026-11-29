import type { NodeManifest } from '@patchable/spec';

const signal = { type: 'sig' } as const;
const share = { type: 'value', cv: true, min: 0, max: 1 } as const;
/** One of three, which a chooser's number can be wired to. */
const third = { type: 'value', cv: true, default: 0, min: 0, max: 2 } as const;

/**
 * Something that rings. Each rise of `strum`, and each jump of `pitch`, plucks the
 * next of its voices, and what is at `in` sets it going too. `pitch` is 1 per
 * octave on top of `tune`, in semitones from C3. `model` is what rings: 0 a bar or
 * a bell, 1 a few strings sounding together, 2 one string. `voices` is how many
 * may ring on at once: 0 for one, 1 for two, 2 for four. `structure` shapes it:
 * from harmonic to bell like, the interval of the strings, or the stiffness of
 * one. `brightness` is how much of the top there is, `damping` how long it rings,
 * longer as it goes up, and `position` where it is struck. `odd` and `even` are
 * two takes on it, to be heard apart or as left and right.
 */
export const resonator = {
  type: 'resonator',
  draw: 45,
  inputs: {
    in: signal,
    strum: { type: 'sig', gate: true },
    pitch: signal,
    tune: { type: 'value', cv: true, default: 0, min: -36, max: 36 },
    structure: { ...share, default: 0.25 },
    brightness: { ...share, default: 0.5 },
    damping: { ...share, default: 0.6 },
    position: { ...share, default: 0.3 },
    model: third,
    voices: third,
  },
  outputs: { odd: signal, even: signal },
} as const satisfies NodeManifest;
