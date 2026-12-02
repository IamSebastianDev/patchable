import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';

const stages = [
  {
    stage: 3,
    number: 'III',
    x: 60,
    y: 111,
    outputX: 24.5,
    outputY: 71,
    max: 40,
    turn: 48.41,
    color: 'signal',
  },
  {
    stage: 2,
    number: 'II',
    x: 60,
    y: 191,
    outputX: 24.5,
    outputY: 151,
    max: 20,
    turn: 48.41,
    color: 'linen',
  },
  {
    stage: 1,
    number: 'I',
    x: 62,
    y: 271,
    outputX: 21,
    outputY: 227.5,
    max: 10,
    turn: 46.69,
    color: 'moss',
  },
] as const;

const lettering = { kind: 'label', color: 'coal', style: 'mono' } as const;

const parts: PartTexts = {
  in: [
    'In',
    'Audio into stage I, then stage II and stage III. The stages run upwards on the panel.',
  ],
  bypass: ['Bypass', 'An unchanged copy of the input, before any gain or clipping.'],
  ...Object.fromEntries(
    stages.flatMap(({ stage, number, max }) => [
      [
        `gain_stage_${stage}`,
        [
          `Drive ${number}`,
          `Gain before stage ${number} clips at -1 and +1. Runs from 0.1 to ${max} times; below 1 attenuates the incoming signal.`,
        ] as const,
      ],
      [
        `out_stage_${stage}`,
        [
          `Out ${number}`,
          `Audio after stage ${number}, limited to -1 to +1. ${stage < 3 ? 'Also feeds the next stage; patching this output leaves the cascade connected.' : 'The final output of the three-stage cascade.'}`,
        ] as const,
      ],
    ]),
  ),
};

/** Three hard clippers in series, with a tap before each following stage. */
export const cinisAcris: ModuleSpec = withParts(parts)({
  id: 'Opus Machima:Cinis-Acris',
  name: 'Cinis-Acris',
  manual: `## Getting started

Patch audio to **In** and take **Out I**, **II**, or **III** to hear one, two, or three stages of clipping. The signal moves upward through the stages.

Turn each **Drive** up for saturation or down to attenuate. **Bypass** is an unchanged copy of the input; using an intermediate output does not break the cascade.`,
  creator: 'Opus Machima',
  category: 'Effects',
  description:
    'Three cascaded hard-clipping gain stages with individual outputs, a dry bypass and green, amber and red signal lamps. Drive I, II and III reach 10, 20 and 40 times gain; each can also attenuate. The signal travels upwards from the input.',
  tags: ['distortion', 'drive', 'clip', 'cascade', 'bypass'],
  hp: 6,
  color: 'aluminium',
  finish: 'machined',
  controls: [
    { ...lettering, id: 'title', x: 45, y: 25, text: 'CINIS-ACRIS', size: 9 },
    { ...lettering, id: 'subtitle', x: 45, y: 43, text: 'TRIPLE DRIVE', size: 6 },
    { ...lettering, id: 'maker', x: 45, y: 373, text: 'OPUS MACHIMA', size: 6 },
    // A filled outline keeps the corners sharp. Unequal facets and tapered ends
    // give the signal path its shape without changing the controls' stagger.
    {
      kind: 'line',
      id: 'cascade_bar',
      x: 0,
      y: 0,
      d: 'M 14 343 L 10 326 L 5 306 L 25 292 L 46 272 L 33 252 L 3 224 L 22 211 L 46 190 L 31 172 L 8 148 L 27 132 L 45 111 L 34 96 L 10 74 L 16 54 L 33 61 L 36 69 L 59 91 L 78 110 L 63 129 L 39 152 L 57 173 L 77 193 L 57 210 L 36 230 L 52 249 L 80 273 L 56 295 L 33 316 L 33 333 Z',
      width: 0,
      filled: true,
      color: 'coal',
    },
    ...stages.flatMap(({ stage, number, x, y, outputX, outputY, max, turn, color }): Control[] => [
      {
        kind: 'knob',
        id: `gain_stage_${stage}`,
        x,
        y,
        min: 0.1,
        max,
        default: 2,
        curve: 'exp',
        size: 27,
        cap: 'coal',
      },
      { kind: 'jack', id: `out_stage_${stage}`, x: outputX, y: outputY, dir: 'out' },
      { kind: 'led', id: `clip_stage_${stage}`, x: outputX, y, size: 7, color },
      {
        ...lettering,
        id: `stage_${stage}_label`,
        x: (x + outputX) / 2,
        y: (y + outputY) / 2,
        text: `ST ${number}`,
        turn,
        size: 6,
        color: 'chalk',
      },
    ]),
    { kind: 'line', id: 'input_rule', x: 10, y: 350, d: 'M 0 0 H 70', width: 0.75, color: 'coal' },
    { kind: 'jack', id: 'in', x: 21, y: 311, dir: 'in' },
    { ...lettering, id: 'input_label', x: 21, y: 330, text: 'IN', size: 7, color: 'chalk' },
    {
      kind: 'line',
      id: 'bypass_plate',
      x: 69,
      y: 311,
      d: 'M -11 -9 L 9 -13 L 15 6 L 10 27 L -13 22 Z',
      width: 0,
      filled: true,
      color: 'coal',
    },
    { kind: 'jack', id: 'bypass', x: 69, y: 311, dir: 'out' },
    { ...lettering, id: 'bypass_label', x: 69, y: 330, text: 'BYP', size: 7, color: 'chalk' },
  ],
  nodes: stages.map(({ stage, y }) => ({
    id: `shaper${stage}`,
    type: 'shaper',
    x: 135.5,
    y,
    params: { drive: 2, curve: 'clip' },
  })),
  // The knobs set the actual drive, rather than scaling a saved node parameter.
  // Taking an output is a mult: it does not interrupt the next stage's input.
  wires: [
    ['in', 'bypass'],
    ['in', 'shaper1.in'],
    ['gain_stage_1', 'shaper1.drive'],
    ['shaper1.out', 'out_stage_1'],
    ['shaper1.out', 'shaper2.in'],
    ['gain_stage_2', 'shaper2.drive'],
    ['shaper2.out', 'out_stage_2'],
    ['shaper2.out', 'shaper3.in'],
    ['gain_stage_3', 'shaper3.drive'],
    ['shaper3.out', 'out_stage_3'],
    ...stages.map(({ stage }): [string, string] => [`shaper${stage}.out`, `clip_stage_${stage}`]),
  ],
});
