import type { ModuleSpec } from '@patchable/spec';

/** Two inputs, one normalled to the other, and a wired knob. */
export const spec: ModuleSpec = {
  name: 'x',
  controls: [
    { id: 'amount', kind: 'knob', min: 0, max: 1, default: 0.5 },
    { id: 'l', kind: 'jack', dir: 'in' },
    { id: 'r', kind: 'jack', dir: 'in', normal: 'l' },
    { id: 'out', kind: 'jack', dir: 'out' },
  ],
  nodes: [{ id: 'amp', type: 'gain' }],
  wires: [
    ['l', 'amp.in'],
    ['amount', 'amp.gain'],
    ['amp.out', 'out'],
  ],
};
