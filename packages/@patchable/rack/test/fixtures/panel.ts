import type { ModuleSpec } from '@patchable/spec';

/** A panel with a knob of each curve, one in whole steps, and a slider. */
export const panel: ModuleSpec = {
  id: 'Test:Panel',
  name: 'Panel',
  creator: 'Test',
  controls: [
    { id: 'linear', kind: 'knob', min: 0, max: 10, default: 0 },
    { id: 'exp', kind: 'knob', min: 20, max: 20_000, curve: 'exp', default: 20 },
    { id: 'square', kind: 'knob', min: 0, max: 1, curve: 'square', default: 0 },
    { id: 'steps', kind: 'knob', min: 1, max: 4, format: 'whole', default: 1 },
    { id: 'fader', kind: 'slider', min: 0, max: 1, default: 0 },
  ],
  nodes: [],
  wires: [],
};
