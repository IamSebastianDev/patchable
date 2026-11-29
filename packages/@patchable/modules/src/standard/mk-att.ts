import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  a_amount: ['Amount A', 'Scales the signal. Below zero it is turned upside down.'],
  a_offset: ['Offset A', 'A steady voltage added to the signal.'],
  a_in: ['In A', 'The signal to scale. Unpatched, only the offset comes out.'],
  a_out: ['Out A', 'The scaled and shifted signal.'],
  b_amount: ['Amount B', 'Scales the signal. Below zero it is turned upside down.'],
  b_offset: ['Offset B', 'A steady voltage added to the signal.'],
  b_in: ['In B', 'The signal to scale. Unpatched, only the offset comes out.'],
  b_out: ['Out B', 'The scaled and shifted signal.'],
};

/**
 * Twice over: a signal scaled or turned upside down, and moved up or down. With
 * nothing patched in, the offset is a steady voltage.
 */
export const mkAtt: ModuleSpec = withParts(parts)({
  name: 'MK ATT',
  creator: 'Make Krach',
  description: 'Two attenuverters with voltage offsets.',
  label: 'MK ATT',
  category: 'Utility',
  tags: ['attenuverter', 'attenuator', 'offset'],
  hp: 8,
  color: 'bone',
  controls: [
    { id: 'a_amount', kind: 'knob', x: 32, y: 76, min: -1, max: 1, default: 1, size: 32 },
    { id: 'a_offset', kind: 'knob', x: 88, y: 76, min: -1, max: 1, default: 0, size: 32 },
    { id: 'a_amount_name', kind: 'label', text: 'Amount', x: 32, y: 108 },
    { id: 'a_offset_name', kind: 'label', text: 'Offset', x: 88, y: 108 },
    { id: 'a_in', kind: 'jack', dir: 'in', x: 32, y: 140 },
    { id: 'a_lamp', kind: 'led', x: 60, y: 140 },
    { id: 'a_out', kind: 'jack', dir: 'out', x: 88, y: 140 },
    { id: 'a_in_name', kind: 'label', text: 'In', x: 32, y: 167 },
    { id: 'a_out_name', kind: 'label', text: 'Out', x: 88, y: 167, plate: true },
    { id: 'b_amount', kind: 'knob', x: 32, y: 256, min: -1, max: 1, default: 1, size: 32 },
    { id: 'b_offset', kind: 'knob', x: 88, y: 256, min: -1, max: 1, default: 0, size: 32 },
    { id: 'b_amount_name', kind: 'label', text: 'Amount', x: 32, y: 288 },
    { id: 'b_offset_name', kind: 'label', text: 'Offset', x: 88, y: 288 },
    { id: 'b_in', kind: 'jack', dir: 'in', x: 32, y: 320 },
    { id: 'b_lamp', kind: 'led', x: 60, y: 320 },
    { id: 'b_out', kind: 'jack', dir: 'out', x: 88, y: 320 },
    { id: 'b_in_name', kind: 'label', text: 'In', x: 32, y: 347 },
    { id: 'b_out_name', kind: 'label', text: 'Out', x: 88, y: 347, plate: true },
    { id: 'rule', kind: 'decal', shape: 'square', x: 60, y: 194, size: 92, height: 2 },
  ],
  nodes: [
    { id: 'a_scale', type: 'gain', params: { gain: 0 } },
    { id: 'a_shift', type: 'constantSource', params: { offset: 0 } },
    { id: 'b_scale', type: 'gain', params: { gain: 0 } },
    { id: 'b_shift', type: 'constantSource', params: { offset: 0 } },
  ],
  wires: [
    ['a_in', 'a_scale.in'],
    ['a_amount', 'a_scale.gain'],
    ['a_offset', 'a_shift.offset'],
    ['a_scale.out', 'a_out'],
    ['a_shift.out', 'a_out'],
    ['a_scale.out', 'a_lamp'],
    ['a_shift.out', 'a_lamp'],
    ['b_in', 'b_scale.in'],
    ['b_amount', 'b_scale.gain'],
    ['b_offset', 'b_shift.offset'],
    ['b_scale.out', 'b_out'],
    ['b_shift.out', 'b_out'],
    ['b_scale.out', 'b_lamp'],
    ['b_shift.out', 'b_lamp'],
  ],
});
