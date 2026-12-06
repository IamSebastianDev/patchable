import type { ModuleSpec } from '@patchable/spec';

/** A gilt blank with three diamond frames, filling a two-HP gap. */
export const blank2Hp: ModuleSpec = {
  id: 'Organic Ambiance:Blank 2Hp',
  name: 'Blank 2Hp',
  creator: 'Organic Ambiance',
  description: 'A blank panel, 2 HP wide, to fill a gap.',
  manual: `## Getting started

Place this blank in an unused space to fill a 2 HP gap in the rack.

It has no inputs, outputs, or power requirements.`,
  category: 'Utilities',
  tags: ['blank', '2hp', 'placeholder'],
  hp: 2,
  finish: 'gilt',
  controls: [
    { kind: 'decal', id: 'decal1', x: 15, y: 190, shape: 'frame', size: 17, turn: 45 },
    { kind: 'decal', id: 'decal2', x: 15, y: 140, shape: 'frame', size: 17, turn: 45 },
    { kind: 'decal', id: 'decal3', x: 15, y: 240, shape: 'frame', size: 17, turn: 45 },
    { kind: 'decal', id: 'decal4', shape: 'bar', size: 120, height: 5, turn: 90 },
  ],
  nodes: [],
  wires: [],
};
