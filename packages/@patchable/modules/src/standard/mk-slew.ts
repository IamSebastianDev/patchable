import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  rise: ['Rise', 'Seconds it takes to go up by 1.'],
  fall: ['Fall', 'Seconds it takes to go down by 1.'],
  in: ['In', 'The signal to work on.'],
  out: ['Out', 'The signal with its changes slowed down.'],
};

/**
 * Slows a voltage down: the seconds it takes to rise, or to fall, by 1.
 */
export const mkSlew: ModuleSpec = withParts(parts)({
  name: 'MK SLEW',
  creator: 'Make Klang',
  description: 'Smooths changes in voltage.',
  label: 'MK SLEW',
  category: 'Utility',
  tags: ['slew', 'glide', 'portamento'],
  hp: 6,
  color: 'pewter',
  controls: [
    { id: 'rise', kind: 'knob', x: 45, y: 100, min: 0, max: 5, default: 0.2, curve: 'square' },
    { id: 'rise_name', kind: 'label', text: 'Rise', x: 45, y: 140 },
    { id: 'fall', kind: 'knob', x: 45, y: 196, min: 0, max: 5, default: 0.2, curve: 'square' },
    { id: 'fall_name', kind: 'label', text: 'Fall', x: 45, y: 236 },
    { id: 'in', kind: 'jack', dir: 'in', x: 45, y: 284 },
    { id: 'in_name', kind: 'label', text: 'In', x: 45, y: 309 },
    { id: 'out', kind: 'jack', dir: 'out', x: 45, y: 336 },
    { id: 'out_name', kind: 'label', text: 'Out', x: 45, y: 362, plate: true },
  ],
  nodes: [{ id: 'glide', type: 'slew' }],
  wires: [
    ['in', 'glide.in'],
    ['rise', 'glide.rise'],
    ['fall', 'glide.fall'],
    ['glide.out', 'out'],
  ],
});
