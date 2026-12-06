import type { ModuleSpec } from '@patchable/spec';
import { withParts } from '../../parts/with-parts.js';
import { tnyPanel } from '../tny-panel.js';

/**
 * One of four inputs at a time, moved on by each pulse at Step. It goes round
 * all four, and one with nothing patched in is a rest.
 */
export const tnySwitch: ModuleSpec = withParts({
  in1: ['In 1', 'Input 1, passed on first. Unpatched, it is a rest.'],
  in2: ['In 2', 'Input 2. Unpatched, it is a rest.'],
  in3: ['In 3', 'Input 3. Unpatched, it is a rest.'],
  in4: ['In 4', 'Input 4. Unpatched, it is a rest.'],
  step: ['Step', 'Each pulse moves on to the next input.'],
  out: ['Out', 'The input whose turn it is.'],
})({
  id: 'TNY:SWITCH',
  name: 'SWITCH',
  manual: `## Getting started

Patch up to four signals to the numbered inputs and a clock to **Step**. Each pulse advances to the next input, which appears at **Out**.

An unpatched input produces a rest. Try switching between modulation sources or pitch voltages.`,
  creator: 'TNY',
  description: 'Steps through four inputs with each pulse.',
  label: '',
  category: 'Utilities',
  tags: ['sequential switch', 'router'],
  hp: 2,
  color: 'aluminium',
  finish: 'machined',
  controls: tnyPanel({
    title: 'SW',
    jacks: [
      { id: 'in1', dir: 'in', text: '1', y: 86 },
      { id: 'in2', dir: 'in', text: '2', y: 134 },
      { id: 'in3', dir: 'in', text: '3', y: 182 },
      { id: 'in4', dir: 'in', text: '4', y: 230 },
      { id: 'step', dir: 'in', text: 'STEP', y: 278, gate: true },
      { id: 'out', dir: 'out', text: 'OUT', y: 328 },
    ],
  }),
  nodes: [{ id: 'pick', type: 'selector' }],
  wires: [
    ['in1', 'pick.a'],
    ['in2', 'pick.b'],
    ['in3', 'pick.c'],
    ['in4', 'pick.d'],
    ['step', 'pick.step'],
    ['pick.out', 'out'],
  ],
});
