import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { grundtonPanel } from '../grundton-panel.js';

const parts: PartTexts = {
  a: ['A', 'First gate or trigger. High only above 0.5; unpatched, low.'],
  b: ['B', 'Second gate or trigger. High only above 0.5; unpatched, low.'],
  and: ['AND', '1 while both inputs are high, otherwise 0.'],
  nand: ['NAND', 'The inverse of AND: 0 while both inputs are high, otherwise 1.'],
  or: ['OR', '1 while either input is high, otherwise 0. With B unpatched, passes A through.'],
  nor: ['NOR', 'The inverse of OR. With B unpatched, inverts A.'],
  xor: [
    'XOR',
    '1 while exactly one input is high, otherwise 0. With B unpatched, passes A through.',
  ],
  xnor: [
    'XNOR',
    'The inverse of XOR: 1 while the inputs agree, otherwise 0. With B unpatched, inverts A.',
  ],
};

/** Each operation and its inverse share a row above the Grundton rule. */
const pairs = [
  ['and', 'nand', 105],
  ['or', 'nor', 161],
  ['xor', 'xnor', 217],
] as const;

const jacks = [
  { id: 'a', dir: 'in', x: 15, y: 278 },
  { id: 'b', dir: 'in', x: 45, y: 278 },
  ...pairs.flatMap(
    ([out, inverse, y]) =>
      [
        { id: out, dir: 'out', x: 15, y },
        { id: inverse, dir: 'out', x: 45, y },
      ] as const,
  ),
] as const;

/** All three gate combinations and their opposites at once, in four HP. */
export const grundtonLogic: ModuleSpec = withParts(parts)({
  id: 'Grundton:Logic',
  name: 'Logic',
  manual: `## Getting started

Patch gates to **A** and **B**, then choose an output to make a new rhythm. **AND** is high when both are high; **OR** when either is high; **XOR** when exactly one is high.

The other three outputs are their inverses. An unpatched input is low.`,
  creator: 'Grundton',
  description: 'Combines two gates into AND, OR and XOR, with all three inverses alongside.',
  category: 'Utilities',
  tags: ['logic', 'gate', 'trigger', 'and', 'or', 'xor', 'nand', 'nor', 'xnor', 'inverter'],
  hp: 4,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 4, title: 'Logic' }).filter(({ kind }) => kind !== 'led'),
    ...jacks.flatMap(({ id, dir, x, y }): Control[] => [
      { kind: 'jack', id, dir, x, y, gate: true },
      {
        kind: 'label',
        id: `${id}_name`,
        x,
        y: y + 23,
        text: id.toUpperCase(),
        size: 7,
        color: 'chalk',
        plate: dir === 'out',
      },
    ]),
  ],
  nodes: pairs.map(([mode]) => ({ id: mode, type: 'logic', params: { mode } })),
  wires: pairs.flatMap(([mode, inverse]): [string, string][] => [
    ['a', `${mode}.a`],
    ['b', `${mode}.b`],
    [`${mode}.out`, mode],
    [`${mode}.not`, inverse],
  ]),
});
