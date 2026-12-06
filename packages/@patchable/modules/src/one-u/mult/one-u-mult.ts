import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { oneUJacks, rows } from '../one-u-jacks.js';
import { oneUPlate } from '../one-u-plate.js';

const parts: PartTexts = {
  in: ['In', 'The signal to copy.'],
  one: ['Copy 1', 'A copy of the input.'],
  two: ['Copy 2', 'A copy of the input.'],
  three: ['Copy 3', 'A copy of the input.'],
};

/** One signal, three times over. Passive: it needs no power. */
export const oneUMult: ModuleSpec = withParts(parts)({
  id: '1U:MULT',
  name: 'MULT',
  manual: `## Getting started

Patch a signal to **In** and take the three copies to different destinations.

Use it for audio, modulation, gates, or clocks when one source needs to feed several inputs.`,
  creator: '1U',
  description: 'Splits one signal into three passive outputs.',
  label: 'MULT',
  category: 'Utilities',
  tags: ['mult', 'multiple'],
  hp: 6,
  height: '1u',
  color: 'chalk',
  finish: 'machined',
  controls: [
    oneUPlate({ x: 45, width: 78 }),
    { kind: 'jack', id: 'in', dir: 'in', x: 45, y: rows.top },
    ...oneUJacks([
      { id: 'one', dir: 'out', text: '1', x: 20 },
      { id: 'two', dir: 'out', text: '2', x: 45 },
      { id: 'three', dir: 'out', text: '3', x: 70 },
    ]),
  ],
  nodes: [],
  wires: [
    ['in', 'one'],
    ['in', 'two'],
    ['in', 'three'],
  ],
});
