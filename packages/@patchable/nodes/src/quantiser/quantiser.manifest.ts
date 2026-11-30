import type { NodeManifest } from '@patchable/spec';
import { SCALES } from '../scale/scales.manifest.js';

/**
 * Snaps pitch CV, 1 per octave, to the nearest semitone and down into `scale`.
 * `bias` then moves it up along the scale: at 0 not at all, at 1 by one note
 * short of the whole scale.
 */
export const quantiser = {
  type: 'quantiser',
  draw: 5,
  inputs: {
    in: { type: 'sig' },
    scale: { type: 'enum', options: SCALES, default: 'chr' },
    bias: { type: 'value', cv: true, default: 0, min: 0, max: 1 },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
