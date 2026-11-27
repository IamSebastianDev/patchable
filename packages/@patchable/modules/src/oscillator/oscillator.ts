import type { ModuleSpec } from '@patchable/spec';

/** One oscillator and a knob to tune it, in Hertz. */
export const oscillator: ModuleSpec = {
  name: 'Oscillator',
  title: 'VCO',
  category: 'Sources',
  hp: 6,
  controls: [
    { id: 'tune', kind: 'knob', label: 'Tune', min: 20, max: 2000, curve: 'exp', default: 440 },
    { id: 'out', kind: 'jack', label: 'Out', dir: 'out' },
  ],
  nodes: [{ id: 'osc', type: 'oscillator' }],
  wires: [
    ['tune', 'osc.frequency'],
    ['osc.out', 'out'],
  ],
};
