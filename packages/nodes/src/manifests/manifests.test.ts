import { validate } from '@patchable/spec';
import { expect, test } from 'vitest';
import { manifests } from './index.js';

test('each manifest is filed under its own type', () => {
  for (const [key, manifest] of Object.entries(manifests)) expect(manifest.type).toBe(key);
});

test('a voice built from these nodes validates', () => {
  const result = validate(
    {
      name: 'Voice',
      controls: [
        { id: 'tune', kind: 'knob', min: 20, max: 2000, curve: 'exp', default: 110 },
        { id: 'wave', kind: 'switch', options: ['sawtooth', 'square'] },
        { id: 'cutoff', kind: 'knob', min: 30, max: 16000, curve: 'exp', default: 480 },
        { id: 'out', kind: 'jack', dir: 'out' },
      ],
      nodes: [
        { id: 'osc', type: 'oscillator' },
        { id: 'env', type: 'constantSource', params: { offset: 0 } },
        { id: 'f', type: 'biquadFilter', params: { Q: 4, type: 'lowpass' } },
        { id: 'echo', type: 'delay', params: { delayTime: 0.3 } },
        { id: 'amp', type: 'gain' },
      ],
      wires: [
        ['tune', 'osc.frequency'],
        ['wave', 'osc.type'],
        ['cutoff', 'f.frequency'],
        ['osc.out', 'f.in'],
        ['env.out', 'f.detune'],
        ['f.out', 'echo.in'],
        ['echo.out', 'amp.in'],
        ['amp.out', 'out'],
      ],
    },
    manifests,
  );
  expect(result.issues).toEqual([]);
});
