import type { NodeManifest } from '@patchable/spec';

/**
 * Makes a voltage that jumps anything from smooth to a few notes. `steps` at the
 * middle leaves it as it is; below, it glides to each new value, further down in
 * straight lines the whole way and then in curves; above, it is snapped to the
 * notes of `scale`, 1 per octave, fewer and fewer of them until only the root is
 * left. `scale` is 0 major, 1 minor, 2 pentatonic, 3 pelog, 4 raag bhairav, 5 raag
 * shri. `lean` is how much of `steps` is heeded, as in `distribution`.
 */
export const terrace = {
  type: 'terrace',
  draw: 2,
  inputs: {
    in: { type: 'sig' },
    steps: { type: 'value', cv: true, default: 0.5, min: 0, max: 1 },
    scale: { type: 'value', cv: true, default: 0, min: 0, max: 5 },
    lean: { type: 'value', cv: true, default: 1, min: -1, max: 1 },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
