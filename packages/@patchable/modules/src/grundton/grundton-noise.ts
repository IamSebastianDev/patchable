import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';
import { grundtonPanel } from './grundton-panel.js';

const parts: PartTexts = {
  out: ['Out', 'White noise: every frequency at once.'],
};

/** White noise and nothing else, so that there is nothing to light its overtones. */
export const grundtonNoise: ModuleSpec = withParts(parts)({
  name: 'Grundton Noise',
  creator: 'Grundton',
  description: 'White noise.',
  category: 'Sources',
  tags: ['noise', 'white noise'],
  hp: 4,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 4, title: 'Noise' }),
    { kind: 'jack', id: 'out', x: 30, y: 331, dir: 'out' },
    {
      kind: 'label',
      id: 'out_name',
      x: 30,
      y: 354,
      text: 'Out',
      size: 7,
      color: 'chalk',
      plate: true,
    },
  ],
  nodes: [{ id: 'hiss', type: 'noise' }],
  wires: [['hiss.out', 'out']],
});
