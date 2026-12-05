import type { ModuleSpec } from '@patchable/spec';

/** A panel value wired to a native source, so routing can be read without a waveform. */
export const source: ModuleSpec = {
  id: 'Test:Source',
  name: 'Source',
  creator: 'Test',
  controls: [
    { id: 'level', kind: 'knob', min: -1, max: 1, default: 0.5 },
    { id: 'out', kind: 'jack', dir: 'out' },
  ],
  nodes: [{ id: 'value', type: 'constantSource' }],
  wires: [
    ['level', 'value.offset'],
    ['value.out', 'out'],
  ],
};
