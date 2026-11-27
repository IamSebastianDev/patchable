import type { NodeManifest } from '@patchable/spec';

// Hand-written. Port names and enum values are Web Audio's own.

export const oscillator = {
  type: 'oscillator',
  inputs: {
    frequency: { type: 'param', default: 440 },
    detune: { type: 'param', default: 0 },
    type: { type: 'enum', options: ['sine', 'square', 'sawtooth', 'triangle'], default: 'sine' },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;

export const biquadFilter = {
  type: 'biquadFilter',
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

export const gain = {
  type: 'gain',
  inputs: {
    in: { type: 'sig' },
    gain: { type: 'param', default: 1 },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;

export const constantSource = {
  type: 'constantSource',
  inputs: { offset: { type: 'param', default: 1 } },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;

/** Longest delay time, in seconds. Web Audio fixes it when the node is created. */
export const MAX_DELAY_SECONDS = 2;

export const delay = {
  type: 'delay',
  inputs: {
    in: { type: 'sig' },
    delayTime: { type: 'param', default: 0, min: 0, max: MAX_DELAY_SECONDS },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
