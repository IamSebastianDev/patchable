import type { NodeManifest } from '@patchable/spec';

// Manifests are hand-written for now. Port names and enum values are Web Audio's own.
export const oscillator = {
  type: 'oscillator',
  draw: 30,
  inputs: {
    frequency: { type: 'param', default: 440 },
    detune: { type: 'param', default: 0 },
    type: { type: 'enum', options: ['sine', 'square', 'sawtooth', 'triangle'], default: 'sine' },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
