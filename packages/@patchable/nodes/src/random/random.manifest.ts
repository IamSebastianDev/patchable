import type { NodeManifest } from '@patchable/spec';

const out = { type: 'sig' } as const;

/**
 * Chance that can be found again: four values from 0 to 1 for each step of
 * `position` under each `seed`, the same every time. Another seed is another
 * run of them. `seed` is taken in thousandths, as it is when a step begins.
 */
export const random = {
  type: 'random',
  draw: 5,
  inputs: { position: { type: 'sig' }, seed: { type: 'sig' } },
  outputs: { a: out, b: out, c: out, d: out },
} as const satisfies NodeManifest;
