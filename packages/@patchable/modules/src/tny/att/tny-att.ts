import type { ModuleSpec } from '@patchable/spec';
import { withParts } from '../../parts/with-parts.js';
import { tnyPanel } from '../tny-panel.js';

/** A single attenuverter, with zero gain at the centre of the dial. */
export const tnyAtt: ModuleSpec = withParts({
  amount: ['Gain', 'Scales from −1 to +1. Turn left of centre to invert the signal.'],
  in: ['In', 'The audio or CV signal to scale.'],
  out: ['Out', 'The scaled signal.'],
})({
  id: 'TNY:ATT',
  name: 'ATT',
  manual: `## Getting started

Patch a signal to **In** and take **Out** onward. Turn **Gain** right to pass it, left to invert it, or to the centre to silence it.

Try reducing or inverting an envelope before sending it to a filter.`,
  creator: 'TNY',
  description: 'Attenuates or inverts one audio or CV signal.',
  label: '',
  category: 'Utilities',
  tags: ['attenuator', 'attenuverter', 'inverter'],
  hp: 2,
  color: 'aluminium',
  finish: 'machined',
  controls: [
    ...tnyPanel({
      title: 'ATT',
      jacks: [
        { id: 'in', dir: 'in', text: 'IN', y: 214 },
        { id: 'out', dir: 'out', text: 'OUT', y: 322 },
      ],
    }),
    {
      kind: 'knob',
      id: 'amount',
      x: 15,
      y: 106,
      min: -1,
      max: 1,
      default: 1,
      size: 20,
      cap: 'coal',
    },
    { kind: 'label', id: 'amount_name', text: '− / +', x: 15, y: 128, size: 7 },
  ],
  nodes: [{ id: 'scale', type: 'gain', params: { gain: 0 } }],
  wires: [
    ['in', 'scale.in'],
    ['amount', 'scale.gain'],
    ['scale.out', 'out'],
  ],
});
