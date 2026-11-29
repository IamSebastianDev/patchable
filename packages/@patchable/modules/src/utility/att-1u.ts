import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  amount: ['Amount', 'Scales the signal. Below zero it is turned upside down.'],
  in: ['In', 'The signal to work on.'],
  out: ['Out', 'The scaled signal.'],
};

/** A signal scaled down, or turned upside down. */
export const att1u: ModuleSpec = withParts(parts)({
  name: 'MK ATT 1U',
  creator: 'Make Krach',
  description: 'Attenuates or inverts a signal.',
  label: 'ATT',
  category: 'Utility',
  tags: ['attenuverter', 'attenuator'],
  hp: 6,
  height: '1u',
  color: 'bone',
  controls: [
    { id: 'amount', kind: 'knob', x: 45, y: 36, min: -1, max: 1, default: 1, size: 28 },
    { id: 'amount_name', kind: 'label', text: 'Amount', x: 45, y: 56 },
    { id: 'in', kind: 'jack', dir: 'in', x: 24, y: 78 },
    { id: 'in_name', kind: 'label', text: 'In', x: 24, y: 101 },
    { id: 'out', kind: 'jack', dir: 'out', x: 66, y: 78 },
    { id: 'out_name', kind: 'label', text: 'Out', x: 66, y: 101, plate: true },
  ],
  nodes: [{ id: 'scale', type: 'gain', params: { gain: 0 } }],
  wires: [
    ['in', 'scale.in'],
    ['amount', 'scale.gain'],
    ['scale.out', 'out'],
  ],
});
