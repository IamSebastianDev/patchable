import type { NodeManifest } from '@patchable/spec';

const signal = { type: 'sig' } as const;

/** A stereo delay pitch shifter; each channel keeps its own audio history. */
export const pitchShift = {
  type: 'pitchShift',
  draw: 40,
  inputs: {
    left: signal,
    right: signal,
    clear: { type: 'sig', gate: true },
    semitones: { type: 'value', cv: true, default: 12, min: -24, max: 24 },
  },
  outputs: { outLeft: signal, outRight: signal },
} as const satisfies NodeManifest;
