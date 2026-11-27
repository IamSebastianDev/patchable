import type { ManifestRegistry } from '../../src/node/node-manifest.js';

export const manifests: ManifestRegistry = {
  filter: {
    type: 'filter',
    inputs: {
      in: { type: 'sig' },
      frequency: { type: 'param', default: 350 },
      Q: { type: 'param', default: 1 },
      detune: { type: 'param', default: 0 },
      type: { type: 'enum', options: ['lowpass', 'bandpass', 'highpass'] },
    },
    outputs: { out: { type: 'sig' } },
  },
  gain: {
    type: 'gain',
    inputs: { in: { type: 'sig' }, gain: { type: 'param', default: 1, min: -10, max: 10 } },
    outputs: { out: { type: 'sig' } },
  },
};
