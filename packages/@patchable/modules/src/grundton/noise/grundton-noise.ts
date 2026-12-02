import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { grundtonPanel } from '../grundton-panel.js';

const parts: PartTexts = {
  blend: ['Mix', 'What Mix gives: all white at the left, all pink at the right.'],
  mixed: ['Mix out', 'White and pink noise blended.'],
  white: ['White', 'Every frequency at once: a bright hiss.'],
  pink: ['Pink', 'As loud in every octave: a darker rush.'],
};

/** The outputs, each with how low it sits and what it is called. */
const outputs = [
  ['mixed', 'Mix', 190],
  ['white', 'White', 278],
  ['pink', 'Pink', 331],
] as const;

const name = { kind: 'label', x: 30, size: 7, color: 'chalk', plate: true } as const;

/** White noise, pink noise and a blend of both. Nothing here lights its overtones. */
export const grundtonNoise: ModuleSpec = withParts(parts)({
  id: 'Grundton:Noise',
  name: 'Noise',
  manual: `## Getting started

Patch **White** or **Pink** to an amplifier, filter, or sample-and-hold. White is brighter; pink has more low-frequency weight.

Use **Mix out** and the **Mix** knob to blend the two colours.`,
  creator: 'Grundton',
  description: 'White noise, pink noise and a mix of the two.',
  category: 'Sources',
  tags: ['noise', 'white noise', 'pink noise'],
  hp: 4,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 4, title: 'Noise' }),
    {
      kind: 'knob',
      id: 'blend',
      x: 30,
      y: 105,
      size: 36,
      min: 0,
      max: 1,
      default: 0.5,
      cap: 'chalk',
    },
    { kind: 'label', id: 'blend_name', x: 30, y: 144, text: 'Mix' },
    ...outputs.flatMap(([id, text, y]): Control[] => [
      { kind: 'jack', id, x: 30, y, dir: 'out' },
      { ...name, id: `${id}_name`, y: y + 23, text },
    ]),
  ],
  nodes: [
    { id: 'hiss', type: 'noise' },
    { id: 'between', type: 'crossfade' },
  ],
  wires: [
    ['hiss.out', 'white'],
    ['hiss.pink', 'pink'],
    ['hiss.out', 'between.a'],
    ['hiss.pink', 'between.b'],
    ['blend', 'between.mix'],
    ['between.out', 'mixed'],
  ],
});
