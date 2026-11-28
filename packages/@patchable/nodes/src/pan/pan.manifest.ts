import type { NodeManifest } from '@patchable/spec';

/** Places a signal between `left` and `right`: `pan` from -1 to 1, at equal power. */
export const pan = {
  type: 'pan',
  draw: 10,
  inputs: { in: { type: 'sig' }, pan: { type: 'param', default: 0 } },
  outputs: { left: { type: 'sig' }, right: { type: 'sig' } },
} as const satisfies NodeManifest;
