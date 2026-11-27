import type { ModuleSpec } from '@patchable/spec';

/** One of every kind of control, with every optional field somewhere. */
export const everything: ModuleSpec = {
  name: 'Everything',
  title: 'ALL',
  description: 'For round trips.',
  category: 'Test',
  hp: 12,
  color: 'moss',
  finish: 'print',
  controls: [
    {
      id: 'tune',
      kind: 'knob',
      label: 'Tune',
      x: 20,
      y: 30,
      min: 20,
      max: 200,
      curve: 'exp',
      default: 100,
    },
    { id: 'level', kind: 'slider', min: 0, max: 1, default: 0.5 },
    {
      id: 'wave',
      kind: 'switch',
      options: ['sine', 'square'],
      labels: ['SIN', 'SQR'],
      default: 'sine',
    },
    { id: 'push', kind: 'button', mode: 'toggle', default: true },
    { id: 'l', kind: 'jack', dir: 'in' },
    { id: 'r', kind: 'jack', dir: 'in', gate: true, normal: 'l' },
    { id: 'out', kind: 'jack', dir: 'out' },
    { id: 'lamp', kind: 'led' },
    { id: 'view', kind: 'scope' },
    { id: 'dot', kind: 'decal', shape: 'ring', x: 10, y: 20, size: 30, turn: 15, color: 'rust' },
    { id: 'art', kind: 'image', source: 'data:image/png;base64,iVBORw0KGgo=', size: 40, turn: 5 },
  ],
  nodes: [
    { id: 'osc', type: 'oscillator', x: 150, y: 10, params: { type: 'sine', detune: 0 } },
    { id: 'amp', type: 'gain' },
  ],
  wires: [
    ['tune', 'osc.frequency'],
    ['wave', 'osc.type'],
    ['osc.out', 'amp.in'],
    ['level', 'amp.gain'],
    ['amp.out', 'out'],
    ['amp.out', 'lamp'],
  ],
};
