import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  in: ['In', 'The signal to copy.'],
  one: ['Copy 1', 'A copy of the input.'],
  two: ['Copy 2', 'A copy of the input.'],
  three: ['Copy 3', 'A copy of the input.'],
};

/** One signal, three times over. Passive: it needs no power. */
export const mult1u: ModuleSpec = withParts(parts)({
  name: 'MK MULT 1U',
  creator: 'Make Krach',
  description: 'Splits one signal into three passive outputs.',
  label: 'MULT',
  category: 'Utility',
  tags: ['mult', 'multiple'],
  hp: 6,
  height: '1u',
  color: 'slate',
  controls: [
    { id: 'in', kind: 'jack', dir: 'in', x: 45, y: 34 },
    { id: 'in_name', kind: 'label', text: 'In', x: 45, y: 56 },
    { id: 'one', kind: 'jack', dir: 'out', x: 20, y: 78 },
    { id: 'one_name', kind: 'label', text: '1', x: 20, y: 101, plate: true },
    { id: 'two', kind: 'jack', dir: 'out', x: 45, y: 78 },
    { id: 'two_name', kind: 'label', text: '2', x: 45, y: 101, plate: true },
    { id: 'three', kind: 'jack', dir: 'out', x: 70, y: 78 },
    { id: 'three_name', kind: 'label', text: '3', x: 70, y: 101, plate: true },
  ],
  nodes: [],
  wires: [
    ['in', 'one'],
    ['in', 'two'],
    ['in', 'three'],
  ],
});
