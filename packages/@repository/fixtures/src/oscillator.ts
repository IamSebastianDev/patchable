import type { ModuleSpec } from '@patchable/spec';

/** One oscillator and a knob to tune it, in Hertz. */
export const oscillator: ModuleSpec = {
  creator: 'Test',
  id: 'Test:Oscillator',
  name: 'Oscillator',
  label: 'VCO',
  category: 'Sources',
  hp: 6,
  controls: [
    { id: 'tune', kind: 'knob', min: 20, max: 2000, curve: 'exp', default: 440 },
    { id: 'out', kind: 'jack', dir: 'out', name: 'Out', description: 'A sine wave.' },
    { id: 'tune_name', kind: 'label', text: 'Tune', x: 45, y: 60 },
    { id: 'out_name', kind: 'label', text: 'Out', plate: true, x: 45, y: 313 },
  ],
  nodes: [{ id: 'osc', type: 'oscillator' }],
  wires: [
    ['tune', 'osc.frequency'],
    ['osc.out', 'out'],
  ],
};
