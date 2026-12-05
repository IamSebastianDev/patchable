import type { ModuleSpec } from '@patchable/spec';

/** Three mixer channels whose unused outputs continue into the next channel. */
export const cascade: ModuleSpec = {
  id: 'Test:Cascade',
  name: 'Cascade',
  creator: 'Test',
  controls: [
    { id: 'first', kind: 'jack', dir: 'out', normal: 'second' },
    { id: 'second', kind: 'jack', dir: 'out', normal: 'third' },
    { id: 'third', kind: 'jack', dir: 'out' },
    { id: 'light', kind: 'led' },
  ],
  nodes: [
    { id: 'a', type: 'constantSource', params: { offset: 0.125 } },
    { id: 'b', type: 'constantSource', params: { offset: 0.25 } },
    { id: 'c', type: 'constantSource', params: { offset: 0.5 } },
  ],
  wires: [
    ['a.out', 'first'],
    ['b.out', 'second'],
    ['c.out', 'third'],
    ['second', 'light'],
  ],
};
