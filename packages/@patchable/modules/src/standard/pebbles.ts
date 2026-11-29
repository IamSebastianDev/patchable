import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

/** The scales the voltages can be snapped to, in the order the button steps. */
const scales = ['free', 'maj', 'min', 'pent', 'dor', 'blues'] as const;

/*
 * Which of the two gates a step goes to: a coin, which Bias weighs. Each lasts as
 * long as the clock is up.
 */
const gateCode = `// @p1 Bias
// @in1 Clock
// @in2 Chance
// @out1 T1
// @out2 T2
return () => {
  const up = inputs[0] > 0.5;
  const second = inputs[1] < p[0];
  out[0] = up && !second ? 1 : 0;
  out[1] = up && second ? 1 : 0;
};
`;

/*
 * Three voltages from three throws: Spread is how far apart they land, Bias where
 * the middle is. Steps past half snaps them to the scale; below it they slide.
 */
const voltageCode = `// @p1 Spread
// @p2 Bias
// @p3 Steps
// @in1 X1
// @in2 X2
// @in3 X3
// @in4 Scale
// @out1 X1
// @out2 X2
// @out3 X3
const SCALES = [
  null, [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10], [0, 2, 4, 7, 9],
  [0, 2, 3, 5, 7, 9, 10], [0, 3, 5, 6, 7, 10],
];
const held = [0, 0, 0];

return () => {
  const spread = Math.min(1, Math.max(0, p[0]));
  const bias = Math.min(1, Math.max(0, p[1]));
  const scale = SCALES[Math.round(inputs[3])];
  const slide = Math.max(0, 0.5 - p[2]) * 0.4;
  const ease = slide > 0 ? 1 - Math.exp(-1 / (slide * sampleRate)) : 1;

  for (let i = 0; i < 3; i += 1) {
    let volts = (bias - 0.5) * 2 + (inputs[i] - 0.5) * 4 * spread;
    if (scale && p[2] >= 0.5) {
      const note = Math.round(volts * 12);
      const within = ((note % 12) + 12) % 12;
      let step = 0;
      for (let k = 0; k < scale.length; k += 1) if (scale[k] <= within) step = scale[k];
      volts = (note - within + step) / 12;
    }
    held[i] += (volts - held[i]) * ease;
    out[i] = held[i];
  }
};
`;

const parts: PartTexts = {
  scale_button: ['Scale', 'Steps through the scales the voltages are snapped to.'],
  rate: ['Rate', 'How fast it steps, while nothing is patched into Clock.'],
  deja_vu: ['Déjà vu', 'None: always new. All the way: the same loop comes round.'],
  spread: ['Spread', 'How far apart the voltages land.'],
  gate_bias: ['Gate bias', 'Weighs the coin: up sends more steps to T2.'],
  length: ['Length', 'How many steps the loop is.'],
  steps: ['Steps', 'Past half, snapped to the scale. Below, they slide.'],
  bias: ['Bias', 'Where the middle of the voltages is.'],
  clock_in: ['Clock', 'Steps it, in place of Rate.'],
  reset_in: ['Reset', 'Back to the first step of the loop.'],
  rate_cv: ['Rate CV', 'Moves the rate by 60 beats a minute per unit.'],
  deja_cv: ['Déjà vu CV', 'Added to Déjà vu.'],
  spread_cv: ['Spread CV', 'Added to Spread.'],
  bias_cv: ['Bias CV', 'Added to Bias.'],
  t1: ['T1', 'A gate for the steps the coin gives to one side.'],
  t2: ['T2', 'A gate for the others.'],
  t3: ['Clock out', 'A gate for every step.'],
  x1: ['X1', 'A voltage per step, 1 per octave.'],
  x2: ['X2', 'Another.'],
  x3: ['X3', 'And another.'],
};

const label = (id: string, text: string, x: number, y: number, size = 9) =>
  ({ id, kind: 'label', text, x, y, size }) as const;

/** A pebble: an oval of dots, where it lies and how large. */
const stones = [
  [30, 82, 14, 10],
  [96, 72, 9, 7],
  [172, 76, 12, 9],
  [248, 84, 15, 11],
  [92, 150, 13, 10],
  [178, 146, 10, 8],
  [16, 150, 8, 6],
  [258, 156, 8, 7],
  [135, 170, 7, 5],
  [66, 252, 10, 8],
  [200, 254, 12, 9],
] as const;

const knobs = [
  {
    id: 'rate',
    text: 'rate',
    x: 50,
    y: 114,
    size: 42,
    cap: 'signal',
    min: 20,
    max: 300,
    default: 120,
    format: 'whole',
  },
  {
    id: 'deja_vu',
    text: 'déjà vu',
    x: 135,
    y: 114,
    size: 42,
    cap: 'teal',
    min: 0,
    max: 1,
    default: 0,
  },
  {
    id: 'spread',
    text: 'spread',
    x: 220,
    y: 114,
    size: 42,
    cap: 'mustard',
    min: 0,
    max: 1,
    default: 0.5,
  },
  { id: 'gate_bias', text: 'gate bias', x: 40, y: 196, size: 28, min: 0, max: 1, default: 0.5 },
  {
    id: 'length',
    text: 'length',
    x: 103,
    y: 196,
    size: 28,
    min: 1,
    max: 16,
    default: 8,
    format: 'whole',
  },
  { id: 'steps', text: 'steps', x: 167, y: 196, size: 28, min: 0, max: 1, default: 0.75 },
  { id: 'bias', text: 'bias', x: 230, y: 196, size: 28, min: 0, max: 1, default: 0.5 },
] as const;

const column = (index: number) => 25 + index * 44;

/** Each output's lamp sits beside its name, on the plate. */
const beside = (index: number) => column(index) + 15;

const ins = [
  ['clock_in', 'clock'],
  ['reset_in', 'reset'],
  ['rate_cv', 'rate'],
  ['deja_cv', 'déjà'],
  ['spread_cv', 'spread'],
  ['bias_cv', 'bias'],
] as const;

const outs = ['t1', 't2', 't3', 'x1', 'x2', 'x3'] as const;
const outNames = ['t1', 't2', 'clock', 'x1', 'x2', 'x3'] as const;

/** Random gates and voltages that can loop, after Marbles by Mutable Instruments. */
export const pebbles: ModuleSpec = withParts(parts)({
  name: 'Pebbles',
  creator: 'Nada Instruments',
  description: 'Random rhythms and melodies that can be caught in a loop.',
  label: '',
  category: 'Modulation',
  hp: 18,
  color: 'chalk',
  finish: 'porcelain',
  controls: [
    { id: 'rule', kind: 'line', dotted: true, x: 1.5, y: 20, d: 'M 0 0 L 267 0', width: 1.4 },
    ...stones.map(([x, y, wide, tall], index): ModuleSpec['controls'][number] => ({
      id: `pebble${index}`,
      kind: 'line',
      dotted: true,
      x: x - wide,
      y,
      d: `M 0 0 A ${wide} ${tall} 0 1 0 ${wide * 2} 0 A ${wide} ${tall} 0 1 0 0 0`,
      width: index % 3 === 0 ? 1.5 : 1,
    })),
    {
      id: 'outputs',
      kind: 'decal',
      shape: 'square',
      x: 135,
      y: 332,
      size: 262,
      height: 52,
      rounding: 30,
      color: 'coal',
    },
    { id: 'mark', kind: 'decal', shape: 'paisley', x: 88, y: 10, size: 12, turn: -12 },
    { ...label('title', 'pebbles', 123, 10, 15), style: 'deco' },
    { ...label('kind', 'random', 170, 12, 9), style: 'deco' },
    { ...label('maker', 'Nada Instruments', 135, 372, 9), style: 'deco' },
    ...scales.flatMap((scale, index): ModuleSpec['controls'] => [
      {
        id: `scale_lamp${index + 1}`,
        kind: 'led',
        x: 28 + index * 34,
        y: 38,
        size: 7,
        color: 'moss',
      },
      label(`scale_name${index + 1}`, scale, 28 + index * 34, 52, 8),
    ]),
    { id: 'scale_button', kind: 'button', size: 24, x: 242, y: 42 },
    label('scale_title', 'scale', 242, 64, 8),
    ...knobs.flatMap(({ text, ...knob }): ModuleSpec['controls'] => [
      { ...knob, kind: 'knob' },
      label(`${knob.id}_name`, text, knob.x, knob.y + knob.size / 2 + 13),
    ]),
    { id: 't1_lamp', kind: 'led', x: beside(0), y: 320, size: 5, color: 'moss' },
    { id: 't2_lamp', kind: 'led', x: beside(1), y: 320, size: 5, color: 'moss' },
    { id: 't3_lamp', kind: 'led', x: beside(2), y: 320, size: 5, color: 'mustard' },
    ...[3, 4, 5].map((index): ModuleSpec['controls'][number] => ({
      id: `x${index - 2}_lamp`,
      kind: 'led',
      behaviour: 'bipolar',
      x: beside(index),
      y: 320,
      size: 5,
      color: 'moss',
      negative: 'signal',
    })),
    ...ins.flatMap(([id, text], index): ModuleSpec['controls'] => [
      { id, kind: 'jack', dir: 'in', x: column(index), y: 280 },
      label(`${id}_name`, text, column(index), 298, 8),
    ]),
    ...outs.flatMap((id, index): ModuleSpec['controls'] => [
      { ...label(`${id}_name`, outNames[index]!, column(index), 320, 8), color: 'chalk' },
      { id, kind: 'jack', dir: 'out', x: column(index), y: 340 },
    ]),
  ],
  // A sequencer keeps time, chance throws the dice at each step, and code makes
  // gates and voltages of what comes up.
  nodes: [
    { id: 'faster', type: 'gain', params: { gain: 60 }, x: 144, y: 20 },
    { id: 'time', type: 'sequencer', params: { length: 64, ticks: 2 }, x: 300, y: 20 },
    { id: 'dice', type: 'chance', x: 456, y: 20 },
    { id: 'scale_pick', type: 'chooser', params: { count: 6 }, x: 144, y: 220 },
    { id: 'coins', type: 'firmware', code: gateCode, x: 612, y: 20 },
    { id: 'volts', type: 'firmware', code: voltageCode, x: 612, y: 220 },
  ],
  wires: [
    ['rate', 'time.tempo'],
    ['rate_cv', 'faster.in'],
    ['faster.out', 'time.tempo'],
    ['clock_in', 'time.clock'],
    ['reset_in', 'time.reset'],
    ['time.gate', 'dice.clock'],
    ['reset_in', 'dice.reset'],
    ['length', 'dice.length'],
    ['deja_vu', 'dice.repeat'],
    ['deja_cv', 'dice.repeat'],

    ['time.gate', 'coins.in1'],
    ['dice.a', 'coins.in2'],
    ['gate_bias', 'coins.p1'],
    ['coins.out1', 't1'],
    ['coins.out2', 't2'],
    ['time.gate', 't3'],
    ['coins.out1', 't1_lamp'],
    ['coins.out2', 't2_lamp'],
    ['time.gate', 't3_lamp'],

    ['scale_button', 'scale_pick.a'],
    ...scales.map((_, index): ModuleSpec['wires'][number] => [
      `scale_pick.lamp${index + 1}`,
      `scale_lamp${index + 1}`,
    ]),
    ['scale_pick.out', 'volts.in4'],
    ['dice.b', 'volts.in1'],
    ['dice.c', 'volts.in2'],
    ['dice.d', 'volts.in3'],
    ['spread', 'volts.p1'],
    ['spread_cv', 'volts.p1'],
    ['bias', 'volts.p2'],
    ['bias_cv', 'volts.p2'],
    ['steps', 'volts.p3'],
    ...[1, 2, 3].flatMap((n): ModuleSpec['wires'] => [
      [`volts.out${n}`, `x${n}`],
      [`volts.out${n}`, `x${n}_lamp`],
    ]),
  ],
});
