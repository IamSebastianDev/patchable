import type { ModuleSpec } from '../../src/module/module-schema.js';

/** A complete filter module that every check accepts. */
export const vcf: ModuleSpec = {
  id: 'Test:VCF',
  name: 'VCF',
  creator: 'Test',
  hp: 12,
  controls: [
    { id: 'cutoff', kind: 'knob', min: 30, max: 16000, curve: 'exp', default: 480 },
    { id: 'res', kind: 'knob', min: 0.3, max: 22, default: 4 },
    { id: 'cvamt', kind: 'knob', min: -4800, max: 4800, default: 0 },
    { id: 'mode', kind: 'switch', options: ['lowpass', 'highpass'], labels: ['LP', 'HP'] },
    { id: 'in', kind: 'jack', dir: 'in' },
    { id: 'cv', kind: 'jack', dir: 'in' },
    { id: 'out', kind: 'jack', dir: 'out' },
  ],
  nodes: [
    { id: 'f', type: 'filter' },
    { id: 'ca', type: 'gain', params: { gain: 0 } },
  ],
  wires: [
    ['in', 'f.in'],
    ['cutoff', 'f.frequency'],
    ['res', 'f.Q'],
    ['mode', 'f.type'],
    ['cv', 'ca.in'],
    ['cvamt', 'ca.gain'],
    ['ca.out', 'f.detune'],
    ['f.out', 'out'],
  ],
};
