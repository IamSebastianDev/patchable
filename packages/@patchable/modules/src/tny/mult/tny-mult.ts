import type { ModuleSpec } from '@patchable/spec';
import { withParts } from '../../parts/with-parts.js';
import { tnyPanel } from '../tny-panel.js';

/** A passive one-to-three multiple for audio, CV or gates. */
export const tnyMult: ModuleSpec = withParts({
  in: ['In', 'The signal to copy.'],
  one: ['Copy 1', 'A copy of the input.'],
  two: ['Copy 2', 'A copy of the input.'],
  three: ['Copy 3', 'A copy of the input.'],
})({
  id: 'TNY:MULT',
  name: 'MULT',
  manual: `## Getting started

Patch a signal to **In** and take the three copies to different destinations.

Use it to share audio, modulation, gates, or clocks.`,
  creator: 'TNY',
  description: 'Copies one audio, CV or gate signal to three outputs. Passive.',
  label: '',
  category: 'Utilities',
  tags: ['mult', 'multiple', 'splitter', 'passive'],
  hp: 2,
  color: 'aluminium',
  finish: 'machined',
  controls: tnyPanel({
    title: 'MULT',
    jacks: [
      { id: 'in', dir: 'in', text: 'IN', y: 106 },
      { id: 'one', dir: 'out', text: '1', y: 178 },
      { id: 'two', dir: 'out', text: '2', y: 250 },
      { id: 'three', dir: 'out', text: '3', y: 322 },
    ],
  }),
  nodes: [],
  wires: [
    ['in', 'one'],
    ['in', 'two'],
    ['in', 'three'],
  ],
});
