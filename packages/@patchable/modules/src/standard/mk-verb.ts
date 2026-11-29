import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  decay: ['Decay', 'How long the room rings, in seconds.'],
  mix: ['Mix', 'From only the dry signal to only the room.'],
  in: ['In', 'The sound to place in a room.'],
  out: ['Out', 'The sound in its room.'],
};

/**
 * A room around whatever comes in: how long it rings, and how much is heard.
 */
export const mkVerb: ModuleSpec = withParts(parts)({
  name: 'MK VERB',
  creator: 'Make Krach',
  description: 'Reverb effect for adding space.',
  label: 'MK VERB',
  category: 'Effects',
  tags: ['reverb'],
  hp: 6,
  color: 'plum',
  controls: [
    {
      id: 'decay',
      kind: 'knob',
      x: 45,
      y: 100,
      min: 0.1,
      max: 8,
      default: 2,
      size: 44,
      curve: 'exp',
      style: 'cap',
    },
    { id: 'decay_name', kind: 'label', text: 'Decay', x: 45, y: 140 },
    {
      id: 'mix',
      kind: 'knob',
      x: 45,
      y: 196,
      min: 0,
      max: 1,
      default: 0.35,
      size: 44,
      style: 'cap',
    },
    { id: 'mix_name', kind: 'label', text: 'Mix', x: 45, y: 236 },
    { id: 'in', kind: 'jack', dir: 'in', x: 45, y: 284 },
    { id: 'in_name', kind: 'label', text: 'In', x: 45, y: 309 },
    { id: 'out', kind: 'jack', dir: 'out', x: 45, y: 336 },
    { id: 'out_name', kind: 'label', text: 'Out', x: 45, y: 362, plate: true },
  ],
  nodes: [{ id: 'room', type: 'reverb' }],
  wires: [
    ['in', 'room.in'],
    ['decay', 'room.decay'],
    ['mix', 'room.mix'],
    ['room.out', 'out'],
  ],
});
