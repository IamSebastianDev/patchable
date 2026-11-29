import type { NodeManifest } from '@patchable/spec';

const share = { type: 'value', cv: true, min: 0, max: 1 } as const;

/**
 * Gives chance a shape: `in`, any value from 0 to 1 as likely as any other, comes
 * out as a voltage that is not. `spread` at nothing always gives the same; towards
 * the middle a bell around it, wider and wider; around two thirds all are as
 * likely; and at the top only the two ends are left. `bias` leans it low or high.
 * `range` is 0 for 0 to 2, 1 for 0 to 5, 2 for -5 to 5. `lean` is how much of
 * `spread` and `bias` is heeded: 1 as set, 0 as at the middle, -1 the other way.
 */
export const distribution = {
  type: 'distribution',
  draw: 2,
  inputs: {
    in: { type: 'sig' },
    spread: { ...share, default: 0.5 },
    bias: { ...share, default: 0.5 },
    range: { type: 'value', cv: true, default: 0, min: 0, max: 2 },
    lean: { type: 'value', cv: true, default: 1, min: -1, max: 1 },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
