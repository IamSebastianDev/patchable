import type { NodeManifest } from '@patchable/spec';

/** Follows `in` no faster than it is let: `rise` and `fall` are the seconds it takes
 * to move by 1. */
export const slew = {
  type: 'slew',
  draw: 5,
  inputs: {
    in: { type: 'sig' },
    rise: { type: 'value', cv: true, default: 0.1, min: 0, max: 10 },
    fall: { type: 'value', cv: true, default: 0.1, min: 0, max: 10 },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
