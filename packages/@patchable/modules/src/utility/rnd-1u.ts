import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  noise: ['Noise', 'White noise.'],
  trig: ['Trig', 'Takes a new random voltage at each pulse.'],
  step: ['Step', 'The random voltage last taken.'],
};

/** Noise, and a random voltage taken from it at each trigger. */
export const rnd1u: ModuleSpec = withParts(parts)({
  name: 'MK RND 1U',
  creator: 'Make Krach',
  description: 'Noise and a random voltage sampled by a trigger.',
  label: 'RND',
  category: 'Utility',
  tags: ['noise', 'random', 'sample and hold', 's&h'],
  hp: 10,
  height: '1u',
  color: 'rust',
  controls: [
    { id: 'lamp', kind: 'led', x: 75, y: 36 },
    { id: 'noise', kind: 'jack', dir: 'out', x: 26, y: 78 },
    { id: 'noise_name', kind: 'label', text: 'Noise', x: 26, y: 101, plate: true },
    { id: 'trig', kind: 'jack', dir: 'in', x: 75, y: 78 },
    { id: 'trig_name', kind: 'label', text: 'Trig', x: 75, y: 101 },
    { id: 'step', kind: 'jack', dir: 'out', x: 124, y: 78 },
    { id: 'step_name', kind: 'label', text: 'Step', x: 124, y: 101, plate: true },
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
