import type { NodeManifest } from '@patchable/spec';

export const biquadFilter = {
  type: 'biquadFilter',
  draw: 20,
  inputs: {
    in: { type: 'sig' },
    frequency: { type: 'param', default: 350 },
    detune: { type: 'param', default: 0 },
    Q: { type: 'param', default: 1 },
    gain: { type: 'param', default: 0 },
    type: {
      type: 'enum',
      options: [
        'lowpass',
        'highpass',
        'bandpass',
        'lowshelf',
        'highshelf',
        'peaking',
        'notch',
        'allpass',
      ],
      default: 'lowpass',
    },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
