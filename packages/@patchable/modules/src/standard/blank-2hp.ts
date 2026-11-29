import type { ModuleSpec } from '@patchable/spec';

/** A narrow blank panel, to fill a gap. It needs no power. */
export const blank2hp: ModuleSpec = {
  name: '2Hp Blank',
  description: 'A narrow blank panel to fill a gap.',
  category: 'Utility',
  tags: ['blank', 'panel'],
  hp: 2,
  color: 'graphite',
  finish: 'machined',
  controls: [
    {
      kind: 'decal',
      id: 'decal1',
      shape: 'circle',
      size: 215,
      blend: 'overlay',
    },
    {
      kind: 'decal',
      id: 'decal2',
      shape: 'circle',
      color: 'graphite',
    },
  ],
  nodes: [],
  wires: [],
};
