import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  time: ['Time', 'Seconds it takes to move by 1, up or down.'],
  in: ['In', 'The signal to work on.'],
  out: ['Out', 'The signal with its changes slowed down.'],
};

/** Slows a voltage down, as much up as down. */
export const slew1u: ModuleSpec = withParts(parts)({
  name: 'MK SLEW 1U',
  creator: 'Make Krach',
  description: 'Smooths rising and falling voltages.',
  label: 'SLEW',
  category: 'Utility',
  tags: ['slew', 'glide', 'portamento'],
  hp: 6,
  height: '1u',
  color: 'pewter',
  controls: [
    {
      id: 'time',
      kind: 'knob',
      x: 45,
      y: 36,
      min: 0,
      max: 5,
      default: 0.2,
      size: 28,
      curve: 'square',
    },
    { id: 'time_name', kind: 'label', text: 'Time', x: 45, y: 56 },
    { id: 'in', kind: 'jack', dir: 'in', x: 24, y: 78 },
    { id: 'in_name', kind: 'label', text: 'In', x: 24, y: 101 },
    { id: 'out', kind: 'jack', dir: 'out', x: 66, y: 78 },
    { id: 'out_name', kind: 'label', text: 'Out', x: 66, y: 101, plate: true },
  ],
  nodes: [{ id: 'glide', type: 'slew' }],
  wires: [
    ['in', 'glide.in'],
    ['time', 'glide.rise'],
    ['time', 'glide.fall'],
    ['glide.out', 'out'],
  ],
});
