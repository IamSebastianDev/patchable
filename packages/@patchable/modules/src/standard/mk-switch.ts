import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  start: ['Input', 'The input that is passed on.'],
  in1: ['In 1', 'Input 1. Unpatched, it is a rest.'],
  in2: ['In 2', 'Input 2. Unpatched, it is a rest.'],
  in3: ['In 3', 'Input 3. Unpatched, it is a rest.'],
  in4: ['In 4', 'Input 4. Unpatched, it is a rest.'],
  step: ['Step', 'Each pulse moves on to the next input.'],
  out: ['Out', 'The input that is chosen.'],
};

/**
 * One of four inputs at a time: the one chosen, moved on by each pulse at Step.
 * It goes round all four, and one with nothing patched in is a rest.
 */
export const mkSwitch: ModuleSpec = withParts(parts)({
  name: 'MK SWITCH',
  creator: 'Make Klang',
  description: 'Steps through four inputs with each pulse.',
  label: 'MK SW',
  category: 'Utility',
  tags: ['sequential switch', 'router'],
  hp: 6,
  color: 'linen',
  controls: [
    { id: 'screen', kind: 'display', x: 45, y: 58, size: 48 },
    {
      id: 'start',
      kind: 'switch',
      appearance: 'rotary',
      style: 'pointer',
      options: ['a', 'b', 'c', 'd'],
      labels: ['1', '2', '3', '4'],
      default: 'a',
      x: 45,
      y: 100,
    },
    { id: 'in1', kind: 'jack', dir: 'in', x: 24, y: 160 },
    { id: 'in1_name', kind: 'label', text: '1', x: 24, y: 184 },
    { id: 'in2', kind: 'jack', dir: 'in', x: 66, y: 160 },
    { id: 'in2_name', kind: 'label', text: '2', x: 66, y: 184 },
    { id: 'in3', kind: 'jack', dir: 'in', x: 24, y: 218 },
    { id: 'in3_name', kind: 'label', text: '3', x: 24, y: 242 },
    { id: 'in4', kind: 'jack', dir: 'in', x: 66, y: 218 },
    { id: 'in4_name', kind: 'label', text: '4', x: 66, y: 242 },
    { id: 'step', kind: 'jack', dir: 'in', x: 45, y: 280 },
    { id: 'step_name', kind: 'label', text: 'Step', x: 45, y: 305 },
    { id: 'out', kind: 'jack', dir: 'out', x: 45, y: 336 },
    { id: 'out_name', kind: 'label', text: 'Out', x: 45, y: 362, plate: true },
  ],
  nodes: [{ id: 'pick', type: 'selector' }],
  wires: [
    ['start', 'pick.choice'],
    ['start', 'screen'],
    ['in1', 'pick.a'],
    ['in2', 'pick.b'],
    ['in3', 'pick.c'],
    ['in4', 'pick.d'],
    ['step', 'pick.step'],
    ['pick.out', 'out'],
  ],
});
