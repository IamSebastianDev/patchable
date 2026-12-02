import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { grundtonPanel } from '../grundton-panel.js';

const parts: PartTexts = {
  decay: ['Size', 'How long the room rings, in seconds.'],
  mix: ['Mix', 'From only the dry signal to only the room.'],
  in: ['In', 'The sound to place in a room.'],
  out: ['Left', 'The sound in its room, left side.'],
  out_r: ['Right', 'The right side, which rings a little differently.'],
};

const knob = { kind: 'knob', cap: 'chalk', x: 45 } as const;
const jack = { size: 7, color: 'chalk' } as const;

/**
 * A room around whatever comes in. Each side is a room of its own, and as each
 * is made up anew they ring differently: that is what makes it wide. The
 * overtones' two lamps are lit by a side each.
 */
export const grundtonReverb: ModuleSpec = withParts(parts)({
  id: 'Grundton:Reverb',
  name: 'Reverb',
  manual: `## Getting started

Patch a sound to **In** and connect **Left** and **Right** to a stereo output. Set **Size** for the tail and **Mix** for the dry/wet balance.

For a subtler room, start with a low Mix and raise it until the space sits behind the original sound.`,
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
    { kind: 'jack', id: 'in', x: 22.5, y: 278, dir: 'in' },
    { kind: 'jack', id: 'out', x: 22.5, y: 331, dir: 'out' },
    { kind: 'jack', id: 'out_r', x: 67.5, y: 331, dir: 'out' },
    { kind: 'label', id: 'in_name', x: 22.5, y: 301, text: 'In', ...jack },
    { kind: 'label', id: 'out_name', x: 22.5, y: 354, text: 'L', plate: true, ...jack },
    { kind: 'label', id: 'out_r_name', x: 67.5, y: 354, text: 'R', plate: true, ...jack },
  ],
  nodes: [
    { id: 'left', type: 'reverb' },
    { id: 'right', type: 'reverb' },
  ],
  wires: [
    ['in', 'left.in'],
    ['in', 'right.in'],
    ['decay', 'left.decay'],
    ['decay', 'right.decay'],
    ['mix', 'left.mix'],
    ['mix', 'right.mix'],
    ['left.out', 'out'],
    ['right.out', 'out_r'],
    ['left.out', 'lamp_left'],
    ['right.out', 'lamp_right'],
  ],
});
