import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { oneUJacks, rows } from '../one-u-jacks.js';
import { oneUPlate } from '../one-u-plate.js';

const parts: PartTexts = {
  amount: ['Amount', 'Scales the signal. Below zero it is turned upside down.'],
  in: ['In', 'The signal to work on.'],
  out: ['Out', 'The scaled signal.'],
};

/** A signal scaled down, or turned upside down. */
export const oneUAtt: ModuleSpec = withParts(parts)({
  id: '1U:ATT',
  name: 'ATT',
  manual: `## Getting started

Patch a signal to **In** and take **Out** to its destination. Turn **Amount** right to pass it, left to invert it, or to the centre for silence.

Try reducing an LFO before sending it to a pitch or filter input.`,
  creator: '1U',
  description: 'Attenuates or inverts a signal.',
  label: 'ATT',
  category: 'Utilities',
  tags: ['attenuverter', 'attenuator'],
  hp: 6,
  height: '1u',
  color: 'chalk',
  finish: 'machined',
  controls: [
    oneUPlate({ x: 66, width: 40 }),
    { kind: 'knob', id: 'amount', x: 45, y: rows.top, min: -1, max: 1, default: 1, size: 28 },
    { kind: 'label', id: 'less', x: 20, y: rows.top, text: '−', size: 9 },
    { kind: 'label', id: 'more', x: 70, y: rows.top, text: '+', size: 9 },
    ...oneUJacks([
      { id: 'in', dir: 'in', text: 'In', x: 24 },
      { id: 'out', dir: 'out', text: 'Out', x: 66 },
    ]),
  ],
  nodes: [{ id: 'scale', type: 'gain', params: { gain: 0 } }],
  wires: [
    ['in', 'scale.in'],
    ['amount', 'scale.gain'],
    ['scale.out', 'out'],
  ],
});
