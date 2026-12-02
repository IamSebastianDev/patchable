import type { ModuleSpec } from '@patchable/spec';

/** The smallest module that makes a sound. */
export const tone: ModuleSpec = {
  id: 'Test:Tone',
  name: 'Tone',
  creator: 'Test',
  controls: [{ id: 'out', kind: 'jack', dir: 'out' }],
  nodes: [{ id: 'osc', type: 'oscillator', params: { frequency: 440 } }],
  wires: [['osc.out', 'out']],
};
