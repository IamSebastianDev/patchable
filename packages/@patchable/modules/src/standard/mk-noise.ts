import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  knoblfofreq: ['LFO rate', 'How fast the slow sine goes, in Hz.'],
  outnoise: ['Noise', 'White noise, for percussion, wind and random voltages.'],
  outlfo: ['LFO', 'A slow sine around zero, to modulate with.'],
};

/** White noise, and a slow sine to modulate with. */
export const mkNoise: ModuleSpec = withParts(parts)({
  name: 'MK NOISE',
  creator: 'Make Krach',
  description: 'White noise and a slow sine for modulation.',
  category: 'Sources',
  tags: ['noise', 'lfo'],
  label: 'MK NOISE',
  hp: 6,
  controls: [
    {
      kind: 'led',
      id: 'led1',
      x: 45,
      y: 67,
      color: 'chalk',
    },
    {
      kind: 'jack',
      id: 'outlfo',
      x: 45,
      y: 319,
      dir: 'out',
    },
    {
      kind: 'jack',
      id: 'outnoise',
      x: 45,
      y: 108,
      dir: 'out',
    },
    {
      kind: 'knob',
      id: 'knoblfofreq',
      x: 45,
      y: 241,
      min: 0.01,
      max: 20,
      default: 1,
      curve: 'exp',
    },
    {
      kind: 'label',
      id: 'label1',
      x: 45,
      y: 348,
      text: 'LFO',
      plate: true,
    },
    {
      kind: 'label',
      id: 'label2',
      x: 45,
      y: 287,
      text: 'Freq',
    },
    {
      kind: 'label',
      id: 'label3',
      x: 45,
      y: 132,
      text: 'Noise',
    },
    {
      kind: 'decal',
      id: 'decal1',
      x: 45,
      y: 179.5,
      shape: 'bar',
      size: 145,
      turn: 15,
      color: 'rust',
      blend: 'overlay',
    },
  ],
  nodes: [
    {
      id: 'oscillator1',
      type: 'oscillator',
      x: 143,
      y: 273,
      params: {
        type: 'sine',
      },
    },
    {
      id: 'noise1',
      type: 'noise',
      x: 122.5,
      y: 106,
    },
  ],
  wires: [
    ['noise1.out', 'outnoise'],
    ['knoblfofreq', 'oscillator1.frequency'],
    ['oscillator1.out', 'outlfo'],
    ['oscillator1.out', 'led1'],
  ],
});
