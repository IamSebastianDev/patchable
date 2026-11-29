import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';
import { grundtonPanel } from './grundton-panel.js';

const parts: PartTexts = {
  decay: ['Size', 'How long the room rings, in seconds.'],
  mix: ['Mix', 'From only the dry signal to only the room.'],
  in: ['In', 'The sound to place in a room.'],
  out: ['Out', 'The sound in its room.'],
};

const knob = { kind: 'knob', cap: 'chalk', x: 45 } as const;
const jack = { size: 7, color: 'chalk' } as const;

/** A room around whatever comes in, its overtones lit by what comes out. */
export const grundtonReverb: ModuleSpec = withParts(parts)({
  name: 'Grundton Reverb',
  creator: 'Grundton',
  description: 'A room: how long it rings, and how much of it is heard.',
  category: 'Effects',
  tags: ['reverb'],
  hp: 6,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 6, title: 'Reverb' }),
    { ...knob, id: 'decay', y: 105, min: 0.1, max: 8, default: 2, curve: 'exp', format: 'time' },
    { kind: 'label', id: 'decay_name', x: 45, y: 144, text: 'Size' },
    { ...knob, id: 'mix', y: 185, min: 0, max: 1, default: 0.35, format: 'percent' },
    { kind: 'label', id: 'mix_name', x: 45, y: 224, text: 'Mix' },
    { kind: 'jack', id: 'in', x: 22.5, y: 331, dir: 'in' },
    { kind: 'jack', id: 'out', x: 67.5, y: 331, dir: 'out' },
    { kind: 'label', id: 'in_name', x: 22.5, y: 354, text: 'In', ...jack },
    { kind: 'label', id: 'out_name', x: 67.5, y: 354, text: 'Out', plate: true, ...jack },
  ],
  nodes: [{ id: 'room', type: 'reverb' }],
  wires: [
    ['in', 'room.in'],
    ['decay', 'room.decay'],
    ['mix', 'room.mix'],
    ['room.out', 'out'],
    ['room.out', 'lamp_left'],
    ['room.out', 'lamp_right'],
  ],
});
