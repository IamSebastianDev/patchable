import type { Control, ModuleSpec } from '@patchable/spec';
import { withParts } from '../../parts/with-parts.js';
import { tnyPanel } from '../tny-panel.js';

/** The two knobs, one above the other. */
const knobs = [
  { id: 'rise', text: 'RISE', y: 100 },
  { id: 'fall', text: 'FALL', y: 168 },
];

/** Slows a voltage down: the seconds it takes to rise, or to fall, by 1. */
export const tnySlew: ModuleSpec = withParts({
  rise: ['Rise', 'Seconds it takes to go up by 1.'],
  fall: ['Fall', 'Seconds it takes to go down by 1.'],
  in: ['In', 'The signal to work on.'],
  out: ['Out', 'The signal with its changes slowed down.'],
})({
  id: 'TNY:SLEW',
  name: 'SLEW',
  manual: `## Getting started

Patch a changing voltage to **In** and take **Out** to its destination. Set **Rise** and **Fall** to smooth upward and downward changes separately.

Try it between a sequencer and an oscillator for pitch glide.`,
  creator: 'TNY',
  description: 'Slows the rises and falls of one signal.',
  label: '',
  category: 'Utilities',
  tags: ['slew', 'glide', 'portamento'],
  hp: 2,
  color: 'aluminium',
  finish: 'machined',
  controls: [
    ...tnyPanel({
      title: 'SLEW',
      jacks: [
        { id: 'in', dir: 'in', text: 'IN', y: 250 },
        { id: 'out', dir: 'out', text: 'OUT', y: 322 },
      ],
    }),
    ...knobs.flatMap(({ id, text, y }): Control[] => [
      {
        kind: 'knob',
        id,
        x: 15,
        y,
        min: 0,
        max: 5,
        default: 0.2,
        curve: 'square',
        size: 20,
        cap: 'coal',
      },
      { kind: 'label', id: `${id}_name`, text, x: 15, y: y + 22, size: 7 },
    ]),
  ],
  nodes: [{ id: 'glide', type: 'slew' }],
  wires: [
    ['in', 'glide.in'],
    ['rise', 'glide.rise'],
    ['fall', 'glide.fall'],
    ['glide.out', 'out'],
  ],
});
