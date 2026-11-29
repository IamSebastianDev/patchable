import type { NodeManifest } from '@patchable/spec';

const key = { type: 'sig', gate: true } as const;
const pulse = { type: 'sig', gate: true } as const;

/**
 * Turns an octave of keys, C to C, into a voice, the latest key held winning.
 * `pitch` is 1 per octave from the lower C, moved by `octave`, and stays when the
 * key is let go; `gate` is up while a key is down, and `trigger` pulses with each
 * new one.
 */
export const keys = {
  type: 'keys',
  draw: 20,
  inputs: {
    k1: key,
    k2: key,
    k3: key,
    k4: key,
    k5: key,
    k6: key,
    k7: key,
    k8: key,
    k9: key,
    k10: key,
    k11: key,
    k12: key,
    k13: key,
    octave: { type: 'value', cv: true, default: 0, min: -4, max: 4 },
  },
  outputs: { pitch: { type: 'sig' }, gate: pulse, trigger: pulse },
} as const satisfies NodeManifest;
