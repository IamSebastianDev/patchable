import type { NodeManifest } from '@patchable/spec';
import { SCALES } from '../scale/scales.manifest.js';

/** Snaps pitch CV, 1 per octave, to the nearest semitone and down into `scale`. */
export const quantiser = {
  type: 'quantiser',
  draw: 10,
  inputs: {
    in: { type: 'sig' },
    scale: { type: 'enum', options: SCALES, default: 'chr' },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
