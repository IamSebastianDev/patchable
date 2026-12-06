import type { ModuleSpec } from '@patchable/spec';
import { withParts } from '../../parts/with-parts.js';
import { tnyPanel } from '../tny-panel.js';

/** A unity-gain adder using the rack's signal summing at the output jack. */
export const tnySum: ModuleSpec = withParts({
  a: ['A', 'The first signal to add.'],
  b: ['B', 'The second signal to add.'],
  out: ['Out', 'The two inputs added together at unity gain.'],
})({
  id: 'TNY:SUM',
  name: 'SUM',
  manual: `## Getting started

Patch two signals to **A** and **B** and take their sum from **Out**.

The inputs are added at unity gain; lower them beforehand if the result is too strong.`,
  creator: 'TNY',
  description: 'Adds two audio or CV signals at unity gain. Passive.',
  label: '',
  category: 'Utilities',
  tags: ['adder', 'mixer', 'passive'],
  hp: 2,
  color: 'aluminium',
  finish: 'machined',
  controls: tnyPanel({
    title: 'SUM',
    jacks: [
      { id: 'a', dir: 'in', text: 'A', y: 106 },
      { id: 'b', dir: 'in', text: 'B', y: 214 },
      { id: 'out', dir: 'out', text: 'OUT', y: 322 },
    ],
  }),
  nodes: [],
  wires: [
    ['a', 'out'],
    ['b', 'out'],
  ],
});
