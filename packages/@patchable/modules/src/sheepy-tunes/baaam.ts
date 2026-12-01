import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';
import { baaamCode } from './baaam-code.js';
import { baaamRam } from './baaam-ram.js';
import { sheep } from './sheep.js';
import { sheepy } from './sheepy-parts.js';

const parts: PartTexts = {
  shape: ['Shape', 'From a round sine to a hard, nearly square thump.'],
  tune: ['Tune', 'The pitch the kick settles on.'],
  sweep: ['Sweep', 'How far above its pitch each kick starts.'],
  sweep_time: ['Sweep time', 'How long the pitch takes to fall.'],
  decay: ['Decay', 'How long the kick rings.'],
  bonk: ['Bonk', 'Plays a kick by hand.'],
  trig_in: ['Trigger', 'Each rising edge plays a kick.'],
  tune_in: ['V/Oct', 'Moves the pitch: each volt is an octave.'],
  shape_in: ['Shape CV', 'Added to the Shape knob.'],
  decay_in: ['Decay CV', 'Each volt adds a second of ringing.'],
  gain_in: ['Gain', 'Sets the level, from 0 to 1. Full while nothing is patched.'],
  kick_out: ['Kick', 'The kick drum.'],
};

const { felt, jack, decal } = sheepy;

/** A ring around every jack. */
const rings = [
  [22, 52],
  [22, 296],
  [60, 296],
  [98, 296],
  [22, 334],
  [98, 334],
].map(([x, y], index) => decal(`ring${index + 1}`, x!, y!, { shape: 'ring', size: 30 }));

/** The cog behind a small knob, or behind the output. */
const mug = (id: string, x: number, y: number, size: number) =>
  decal(id, x, y, { shape: 'mug', size });

/** A thick chalk path that ties parts together. */
const path = (id: string, x: number, y: number, width: number) =>
  decal(id, x, y, { shape: 'bar', size: width, height: 22 });

/** A kick drum, after the Kickall by Befaco, and the ram that plays it. */
export const baaam: ModuleSpec = withParts(parts)({
  name: 'BÄÄÄM',
  creator: 'Sheepy Tunes',
  description: 'Kick drum with a pitch sweep and a shaper from sine to square.',
  label: '',
  category: 'Drums',
  tags: ['kick', 'drum'],
  hp: 8,
  color: 'coal',
  finish: 'moulded',
  controls: [
    // The artwork first, which the hardware stands on.
    ...baaamRam,
    ...rings,
    mug('tune_gear', 30, 208, 37),
    mug('sweep_gear', 22, 256, 30),
    mug('time_gear', 66, 256, 30),
    mug('kick_gear', 98, 334, 36),
    path('trig_path', 42, 52, 40),
    path('cv_path', 60, 296, 76),
    path('out_path', 60, 334, 76),
    sheep({ id: 'sheep1', x: 66, y: 205, size: 0.9, turn: -12, face: 'dead' }),
    sheep({ id: 'sheep2', x: 44, y: 256, size: 0.7, turn: 14, face: 'dizzy', cheeky: true }),
    sheep({ id: 'sheep3', x: 11, y: 29, size: 0.75, turn: -18, face: 'asleep' }),
    sheep({ id: 'sheep4', x: 109, y: 28, size: 0.7, turn: 24, face: 'wink' }),

    {
      kind: 'knob',
      id: 'shape',
      x: 60,
      y: 128,
      min: 0,
      max: 1,
      default: 0.15,
      size: 44,
      color: 'graphite',
      cap: 'bone',
      style: 'skirted',
    },
    {
      kind: 'knob',
      id: 'tune',
      x: 30,
      y: 208,
      min: 27.5,
      max: 123.5,
      default: 50,
      curve: 'exp',
      format: 'hz',
      size: 30,
      cap: 'bone',
    },
    {
      kind: 'knob',
      id: 'sweep',
      x: 22,
      y: 256,
      min: 0,
      max: 1,
      default: 0.5,
      size: 24,
      cap: 'signal',
    },
    {
      kind: 'knob',
      id: 'sweep_time',
      x: 66,
      y: 256,
      min: 0.005,
      max: 1,
      default: 0.06,
      curve: 'exp',
      format: 'time',
      size: 24,
      cap: 'signal',
    },
    {
      kind: 'slider',
      id: 'decay',
      x: 98,
      y: 228,
      min: 0.075,
      max: 4,
      default: 0.45,
      curve: 'exp',
      format: 'time',
      size: 84,
      cap: 'signal',
    },
    { kind: 'button', id: 'bonk', x: 62, y: 52, size: 32, cap: 'signal' },
    { kind: 'led', id: 'lamp', x: 98, y: 52, color: 'signal' },

    jack('trig_in', 'in', 22, 52),
    jack('tune_in', 'in', 22, 296),
    jack('shape_in', 'in', 60, 296),
    jack('decay_in', 'in', 98, 296),
    jack('gain_in', 'in', 22, 334),
    jack('kick_out', 'out', 98, 334),

    {
      kind: 'label',
      id: 'title',
      x: 60,
      y: 12.5,
      text: 'BÄÄÄM KICK',
      size: 9,
      color: 'graphite',
      style: 'marker',
    },
    felt('trig_name', 'Trig', 22, 74, 5),
    felt('bonk_name', 'Bonk!', 62, 75, 6),
    felt('shape_name', 'Shape', 60, 176, 6),
    felt('tune_name', 'Tune', 30, 231, 5),
    felt('sweep_name', 'Sweep', 22, 276, 5),
    felt('time_name', 'Time', 66, 276, 5),
    felt('decay_name', 'Decay', 98, 279, 5),
    felt('tune_in_name', 'V/Oct', 22, 314, 5),
    felt('shape_in_name', 'Shape', 60, 314, 5),
    felt('decay_in_name', 'Decay', 98, 314, 5),
    felt('gain_name', 'Gain', 22, 353, 5),
    felt('kick_name', 'Kick', 98, 356, 5),
    {
      kind: 'label',
      id: 'maker',
      x: 60,
      y: 366,
      text: 'A Sheepy Kick',
      size: 7,
      color: 'signal',
      style: 'marker',
    },
  ],
  nodes: [{ id: 'kick', type: 'firmware', code: baaamCode }],
  wires: [
    ['tune', 'kick.p1'],
    ['shape', 'kick.p2'],
    ['decay', 'kick.p3'],
    ['sweep_time', 'kick.p4'],
    ['sweep', 'kick.p5'],
    ['trig_in', 'kick.in1'],
    ['gain_in', 'kick.in2'],
    ['tune_in', 'kick.in3'],
    ['shape_in', 'kick.in4'],
    ['decay_in', 'kick.in5'],
    ['bonk', 'kick.in6'],
    ['kick.out1', 'kick_out'],
    ['kick.out2', 'lamp'],
  ],
});
