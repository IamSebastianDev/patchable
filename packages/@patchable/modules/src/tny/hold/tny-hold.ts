import type { ModuleSpec } from '@patchable/spec';
import { withParts } from '../../parts/with-parts.js';
import { tnyPanel } from '../tny-panel.js';

/** Samples a signal on each rising edge and keeps that value until the next. */
export const tnyHold: ModuleSpec = withParts({
  in: ['In', 'The signal to sample.'],
  trig: ['Trigger', 'A rising gate takes one sample.'],
  out: ['Out', 'The last sampled value, held until the next trigger.'],
})({
  id: 'TNY:HOLD',
  name: 'HOLD',
  creator: 'TNY',
  description: 'Samples one signal on each rising trigger and holds it between triggers.',
  label: '',
  category: 'Utility',
  tags: ['sample and hold', 's&h', 'stepped cv'],
  hp: 2,
  color: 'aluminium',
  finish: 'machined',
  controls: tnyPanel({
    title: 'HOLD',
    jacks: [
      { id: 'in', dir: 'in', text: 'IN', y: 106 },
      { id: 'trig', dir: 'in', text: 'TRIG', y: 214, gate: true },
      { id: 'out', dir: 'out', text: 'OUT', y: 322 },
    ],
  }),
  nodes: [{ id: 'hold', type: 'sampleHold' }],
  wires: [
    ['in', 'hold.in'],
    ['trig', 'hold.trigger'],
    ['hold.out', 'out'],
  ],
});
