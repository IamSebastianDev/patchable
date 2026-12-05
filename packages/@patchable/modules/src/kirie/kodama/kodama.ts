import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { kirieHeader } from '../panel/header.js';
import { kirieInk } from '../panel/ink.js';
import { kirieJack } from '../panel/jack.js';
import { kirieLabel } from '../panel/label.js';
import { kirieMaker } from '../panel/maker.js';
import { kiriePlate } from '../panel/plate.js';
import { kodamaArt } from './kodama-art.js';

const parts: PartTexts = {
  time: ['Time', 'Seconds between echoes. Turned while they sound, they bend in pitch.'],
  repeat: ['Repeat', 'How much of each echo goes round again. Fully right, they never die.'],
  mix: ['Mix', 'From only the dry signal to only the echoes.'],
  warp: ['Warp', 'How far the Time input throws the echo time: up to a second for each volt.'],
  time_cv: [
    'Time input',
    'Moves the echo time about the knob, at once: steps and noise make it glitch.',
  ],
  echo: ['Echo', 'Only the echoes.'],
  in: ['In', 'The sound to echo.'],
  out: ['Out', 'The sound with its echoes, as Mix sets them.'],
};

const ink = kirieInk(kodamaArt);

const picture: Control[] = [
  { kind: 'decal', id: 'sun', shape: 'circle', x: 56, y: 129, size: 86, color: 'vermilion' },
  ink('far_paper', 'chalk'),
  ink('far_edge'),
  ink('middle_paper', 'chalk'),
  ink('middle_edge'),
  ink('near_paper', 'chalk'),
  ink('near_edge'),
  ink('front'),
  ink('cuts', 'chalk'),
];

const small = { kind: 'knob', y: 247, size: 27, cap: 'chalk' } as const;
const pale = { size: 8, color: 'chalk' } as const;

/** An echo, warm and darkening, as a tape leaves it: a mountain that answers. */
export const kodama: ModuleSpec = withParts(parts)({
  id: 'Kirie:Kodama',
  name: 'Kodama',
  creator: 'Kirie',
  description: 'Warm echo that darkens as it fades, wavers like tape and bends when turned.',
  category: 'Effects',
  tags: ['delay', 'echo', 'tape', 'dub'],
  manual: `## Getting started

Patch a sound to **In** and take **Out** to your output. **Time** sets how far apart the echoes come, **Repeat** how long they go on and **Mix** how loud they are beside the sound.

## Play it

Turn **Time** while it sounds and the echoes bend, as on tape. With **Repeat** fully right they feed themselves. Patch a slow LFO to the **Time** input and set how far it throws with **Warp**: a little wavers, stepped or fast signals tear the echoes apart. Take **Echo** for the echoes alone.`,
  hp: 8,
  color: 'chalk',
  finish: 'moulded',
  label: '',
  controls: [
    ...picture,
    ...kirieHeader({
      name: 'Kodama',
      type: 'delay',
      widths: [75, 23],
      size: 18,
      kana: 'こだま',
      seal: '谺',
    }),
    {
      kind: 'knob',
      id: 'time',
      x: 56,
      y: 122,
      size: 40,
      min: 0.02,
      max: 1.5,
      default: 0.35,
      curve: 'exp',
      format: 'time',
      cap: 'coal',
    },
    kirieLabel({ id: 'time_name', x: 56, y: 156, text: 'Time', ...pale }),
    { ...small, id: 'repeat', x: 22, min: 0, max: 1.1, default: 0.5 },
    { ...small, id: 'warp', x: 60, min: 0, max: 1, default: 0.25 },
    { ...small, id: 'mix', x: 98, min: 0, max: 1, default: 0.4 },
    { kind: 'led', id: 'lamp', x: 60, y: 222, size: 8, color: 'vermilion' },
    kirieLabel({ id: 'repeat_name', x: 22, y: 268, text: 'Repeat', ...pale }),
    kirieLabel({ id: 'warp_name', x: 60, y: 268, text: 'Warp', ...pale }),
    kirieLabel({ id: 'mix_name', x: 98, y: 268, text: 'Mix', ...pale }),
    // The plate under both outputs.
    kiriePlate({ left: 67, top: 276 }),
    ...kirieJack({ id: 'time_cv', text: 'Time', x: 30, y: 292, dir: 'in' }),
    ...kirieJack({ id: 'echo', text: 'Echo', x: 90, y: 292, dir: 'out' }),
    ...kirieJack({ id: 'in', text: 'In', x: 30, y: 332, dir: 'in' }),
    ...kirieJack({ id: 'out', text: 'Out', x: 90, y: 332, dir: 'out', nameY: 352 }),
    kirieMaker,
  ],
  nodes: [
    { id: 'line', type: 'delay' },
    // The knob is followed slowly, so that a turn bends the echoes.
    { id: 'wanted', type: 'constantSource' },
    { id: 'length', type: 'slew', params: { rise: 0.6, fall: 0.6 } },
    // A tape never runs quite evenly.
    { id: 'wow', type: 'lfo', params: { frequency: 0.7 } },
    { id: 'waver', type: 'gain', params: { gain: 0.0006 } },
    // The Time input is not slowed as the knob is, so that it can jump.
    { id: 'reach', type: 'gain', params: { gain: 0 } },
    // Each time round it loses some top and some bottom, and what grows too loud
    // is rounded off.
    { id: 'dull', type: 'biquadFilter', params: { type: 'lowpass', Q: -3, frequency: 3200 } },
    { id: 'thin', type: 'biquadFilter', params: { type: 'highpass', Q: -3, frequency: 90 } },
    { id: 'warm', type: 'shaper', params: { curve: 'soft' } },
    { id: 'again', type: 'gain', params: { gain: 0 } },
    { id: 'blend', type: 'crossfade' },
  ],
  wires: [
    ['time', 'wanted.offset'],
    ['wanted.out', 'length.in'],
    ['length.out', 'line.delayTime'],
    ['wow.out', 'waver.in'],
    ['waver.out', 'line.delayTime'],
    ['time_cv', 'reach.in'],
    ['warp', 'reach.gain'],
    ['reach.out', 'line.delayTime'],
    ['in', 'line.in'],
    ['line.out', 'dull.in'],
    ['dull.out', 'thin.in'],
    ['thin.out', 'warm.in'],
    ['warm.out', 'again.in'],
    ['again.out', 'line.in'],
    ['warm.out', 'echo'],
    ['in', 'blend.a'],
    ['warm.out', 'blend.b'],
    ['mix', 'blend.mix'],
    ['blend.out', 'out'],
    ['repeat', 'again.gain'],
    ['warm.out', 'lamp'],
  ],
});
