import type { NodeManifest } from '@patchable/spec';

/**
 * Compares two gates, each on above half: `out` is 1 where `mode` holds and 0
 * where it does not, and `not` is the opposite, for nand, nor and xnor. An
 * input with nothing on it is off, so with `a` alone, `or` and `xor` make `not`
 * the inverse of `a`, which is why `or` is where it starts.
 */
export const logic = {
  type: 'logic',
  draw: 5,
  inputs: {
    a: { type: 'sig', gate: true },
    b: { type: 'sig', gate: true },
    mode: { type: 'enum', options: ['and', 'or', 'xor'], default: 'or' },
  },
  outputs: { out: { type: 'sig' }, not: { type: 'sig' } },
} as const satisfies NodeManifest;
