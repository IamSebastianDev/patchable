import type { ModuleSpec } from '@patchable/spec';

/** Keeps a loud patch in check: wire it in before the output. */
export const limiter: ModuleSpec = {
  name: 'Limiter',
  description: 'Limits loud signals before the output.',
  label: 'LIM',
  category: 'Utility',
  hp: 6,
  controls: [
    { id: 'threshold', kind: 'knob', min: -60, max: 0, default: -12 },
    { id: 'in', kind: 'jack', dir: 'in', x: 22.5, y: 336 },
    { id: 'out', kind: 'jack', dir: 'out', x: 67.5, y: 336 },
    { id: 'threshold_name', kind: 'label', text: 'Thresh', x: 45, y: 60 },
    { id: 'in_name', kind: 'label', text: 'In', x: 22.5, y: 313 },
    { id: 'out_name', kind: 'label', text: 'Out', plate: true, x: 67.5, y: 313 },
  ],
  nodes: [{ id: 'limit', type: 'limiter' }],
  wires: [
    ['in', 'limit.in'],
    ['threshold', 'limit.threshold'],
    ['limit.out', 'out'],
  ],
};
