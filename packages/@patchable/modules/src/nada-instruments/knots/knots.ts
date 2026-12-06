import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';

const parts: PartTexts = {
  one: ['In', 'Copied to the three outputs beside it.'],
  copy1: ['Copy 1', 'The same as its input.'],
  copy2: ['Copy 2', 'The same as its input.'],
  copy3: ['Copy 3', 'The same as its input.'],
  add1: ['Add 1', 'Added to the other of the pair.'],
  add2: ['Add 2', 'Added to the other of the pair.'],
  sum1: ['Sum 1', 'The two inputs added together.'],
  sum2: ['Sum 2', 'The same again.'],
  mean1: ['Average 1', 'One of three that are averaged.'],
  mean2: ['Average 2', 'One of three that are averaged.'],
  mean3: ['Average 3', 'One of three that are averaged.'],
  mean: ['Average', 'A third of each of the three, added.'],
};

const label = (id: string, text: string, x: number, y: number, size = 8) =>
  ({ id, kind: 'label', text, x, y, size }) as const;

/** Inputs stand in the left column, outputs in the right. */
const jack = (id: string, dir: 'in' | 'out', y: number) =>
  ({ id, kind: 'jack', dir, x: dir === 'in' ? 15 : 45, y }) as const;

/** A thread from an input's side to an output's, which is how they are tied. */
const tie = (id: string, from: number, to: number) =>
  ({
    id,
    kind: 'line',
    dotted: true,
    x: 15,
    y: from,
    d: `M 0 0 C 18 0 12 ${to - from} 30 ${to - from}`,
    width: 1.2,
  }) as const;

const plate = (id: string, y: number, height: number) =>
  ({
    id,
    kind: 'decal',
    shape: 'square',
    x: 45,
    y,
    size: 28,
    height,
    rounding: 80,
    color: 'coal',
  }) as const;

/** A multiple, an adder and an averager, after Links by Mutable Instruments. */
export const knots: ModuleSpec = withParts(parts)({
  id: 'Nada Instruments:Knots',
  name: 'Knots',
  manual: `## Getting started

Use the first section to copy one signal to three destinations. Patch two signals to the **Add** inputs to get their sum at both Sum outputs.

The **Average** section combines three inputs at one third each. Try it for blending modulation sources.`,
  creator: 'Nada Instruments',
  description: 'Copies one signal to three, adds two, and averages three.',
  label: '',
  category: 'Utilities',
  tags: ['mult', 'multiple', 'mixer'],
  hp: 4,
  color: 'chalk',
  finish: 'porcelain',
  controls: [
    // Too narrow for a name between the holes: it stands under the rule.
    { id: 'rule', kind: 'line', dotted: true, x: 1.5, y: 20, d: 'M 0 0 L 57 0', width: 1.4 },
    { id: 'mark', kind: 'decal', shape: 'paisley', x: 11, y: 34, size: 11, turn: -12 },
    { ...label('title', 'knots', 35, 34, 14), style: 'deco' },

    tie('tie1', 66, 66),
    tie('tie2', 66, 94),
    tie('tie3', 66, 122),
    tie('tie4', 168, 168),
    tie('tie5', 196, 196),
    tie('tie6', 168, 196),
    tie('tie7', 196, 168),
    tie('tie8', 244, 272),
    tie('tie9', 272, 272),
    tie('tie10', 300, 272),
    plate('plate1', 94, 84),
    plate('plate2', 182, 56),
    plate('plate3', 272, 28),

    jack('one', 'in', 66),
    jack('copy1', 'out', 66),
    jack('copy2', 'out', 94),
    jack('copy3', 'out', 122),
    label('copies', '1 : 3', 30, 143),
    jack('add1', 'in', 168),
    jack('add2', 'in', 196),
    jack('sum1', 'out', 168),
    jack('sum2', 'out', 196),
    label('sums', '2 : 2', 30, 219),
    jack('mean1', 'in', 244),
    jack('mean2', 'in', 272),
    jack('mean3', 'in', 300),
    jack('mean', 'out', 272),
    label('means', '3 : 1', 30, 325),
  ],
  // All but the average is only wiring: what arrives at a jack together is added.
  nodes: [{ id: 'third', type: 'gain', params: { gain: 1 / 3 } }],
  wires: [
    ['one', 'copy1'],
    ['one', 'copy2'],
    ['one', 'copy3'],
    ['add1', 'sum1'],
    ['add2', 'sum1'],
    ['add1', 'sum2'],
    ['add2', 'sum2'],
    ['mean1', 'third.in'],
    ['mean2', 'third.in'],
    ['mean3', 'third.in'],
    ['third.out', 'mean'],
  ],
});
