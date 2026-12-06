import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { oneUJacks, rows } from '../one-u-jacks.js';
import { oneUPlate } from '../one-u-plate.js';

const parts: PartTexts = {
  noise: ['Noise', 'White noise.'],
  trig: ['Trig', 'Takes a new random voltage at each pulse.'],
  step: ['Step', 'The random voltage last taken.'],
};

/** Noise, and a random voltage taken from it at each trigger. */
export const oneURnd: ModuleSpec = withParts(parts)({
  id: '1U:RND',
  name: 'RND',
  manual: `## Getting started

Patch a pulse to **Trig** and send **Step** to a modulation or pitch input. Each pulse takes a new random value and holds it.

**Noise** provides continuous white noise independently of the sampled output.`,
  creator: '1U',
  description: 'Noise and a random voltage sampled by a trigger.',
  label: 'RND',
  category: 'Modulation',
  tags: ['noise', 'random', 'sample and hold', 's&h'],
  hp: 8,
  height: '1u',
  color: 'chalk',
  finish: 'machined',
  controls: [
    oneUPlate({ x: 76, width: 76 }),
    { kind: 'led', id: 'lamp', x: 60, y: rows.top, size: 12, color: 'signal' },
    ...oneUJacks([
      { id: 'trig', dir: 'in', text: 'Trig', x: 20, gate: true },
      { id: 'noise', dir: 'out', text: 'Noise', x: 58 },
      { id: 'step', dir: 'out', text: 'Step', x: 94 },
    ]),
  ],
  nodes: [
    { id: 'hiss', type: 'noise' },
    { id: 'hold', type: 'sampleHold' },
  ],
  wires: [
    ['hiss.out', 'noise'],
    ['hiss.out', 'hold.in'],
    ['trig', 'hold.trigger'],
    ['hold.out', 'step'],
    ['trig', 'lamp'],
  ],
});
