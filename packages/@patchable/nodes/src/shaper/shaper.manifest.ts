import type { NodeManifest } from '@patchable/spec';

/**
 * Bends a signal by a curve, after `drive` has made it louder or softer: `clip`
 * cuts at 1, `soft` rounds off, `fold` turns back what goes past, `rectify` makes
 * all of it positive and `step` is 1 above zero and 0 below, which compares.
 */
export const shaper = {
  type: 'shaper',
  draw: 10,
  inputs: {
    in: { type: 'sig' },
    drive: { type: 'param', default: 1 },
    curve: { type: 'enum', options: ['clip', 'soft', 'fold', 'rectify', 'step'], default: 'clip' },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
