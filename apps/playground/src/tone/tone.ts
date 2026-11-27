import type { ModuleSpec } from '@patchable/spec';

/** The first vertical slice: one oscillator wired to one output jack. */
export const tone: ModuleSpec = {
  name: 'Tone',
  controls: [{ id: 'out', kind: 'jack', dir: 'out' }],
  nodes: [{ id: 'osc', type: 'oscillator', params: { frequency: 440 } }],
  wires: [['osc.out', 'out']],
};
