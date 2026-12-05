import type { ModuleSpec } from '@patchable/spec';

/** Three passive groups: patching a group replaces its feed from the one above. */
export const multiple: ModuleSpec = {
  id: 'Test:Multiple',
  name: 'Multiple',
  creator: 'Test',
  controls: [
    { id: 'first', kind: 'jack', dir: 'in' },
    { id: 'second', kind: 'jack', dir: 'in', normal: 'first' },
    { id: 'third', kind: 'jack', dir: 'in', normal: 'second' },
    ...['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id, kind: 'jack', dir: 'out' }) as const),
  ],
  nodes: [],
  wires: [
    ['first', 'a'],
    ['first', 'b'],
    ['second', 'c'],
    ['second', 'd'],
    ['third', 'e'],
    ['third', 'f'],
  ],
};
