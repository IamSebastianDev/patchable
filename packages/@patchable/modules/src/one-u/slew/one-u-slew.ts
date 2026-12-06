import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { oneUJacks, rows } from '../one-u-jacks.js';
import { oneUPlate } from '../one-u-plate.js';

const parts: PartTexts = {
  time: ['Time', 'Seconds it takes to move by 1, up or down.'],
  in: ['In', 'The signal to work on.'],
  out: ['Out', 'The signal with its changes slowed down.'],
};

/** Slows a voltage down, as much up as down. */
export const oneUSlew: ModuleSpec = withParts(parts)({
  id: '1U:SLEW',
  name: 'SLEW',
  manual: `## Getting started

Patch a changing voltage to **In** and take **Out** to its destination. Raise **Time** to smooth both rises and falls.

Try it between a sequencer and an oscillator for pitch glide.`,
  creator: '1U',
  description: 'Smooths rising and falling voltages.',
  label: 'SLEW',
  category: 'Utilities',
  tags: ['slew', 'glide', 'portamento'],
  hp: 6,
  height: '1u',
  color: 'chalk',
  finish: 'machined',
  controls: [
    oneUPlate({ x: 66, width: 40 }),
    {
      kind: 'knob',
      id: 'time',
      x: 45,
      y: rows.top,
      min: 0,
      max: 5,
      default: 0.2,
      size: 28,
      curve: 'square',
    },
    ...oneUJacks([
      { id: 'in', dir: 'in', text: 'In', x: 24 },
      { id: 'out', dir: 'out', text: 'Out', x: 66 },
    ]),
  ],
  nodes: [{ id: 'glide', type: 'slew' }],
  wires: [
    ['in', 'glide.in'],
    ['time', 'glide.rise'],
    ['time', 'glide.fall'],
    ['glide.out', 'out'],
  ],
});
