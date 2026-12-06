import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';

/*
 * How the three voltages heed Spread, Bias and Steps: all as set; the outer two
 * the other way from the middle one; or from the other way, over none, to as set.
 */
const leanCode = `// @in1 Mode
// @out1 X1
// @out2 X2
// @out3 X3
const LEANS = [[1, 1, 1], [-1, 1, -1], [-1, 0, 1]];

return () => {
  const [one, two, three] = LEANS[Math.round(inputs[0])] ?? LEANS[0];
  out[0] = one;
  out[1] = two;
  out[2] = three;
};
`;

const parts: PartTexts = {
  t_range_button: ['Clock range', 'A quarter of the rate, as it is, or four times.'],
  t_model_button: ['Rhythm', 'A coin toss, ratios of the clock, or kick and snare.'],
  x_range_button: ['Range', 'From 0 to 2, 0 to 5, or -5 to 5.'],
  x_mode_button: [
    'Mode',
    'All alike, the outer two opposite, or tilted from one side to the other.',
  ],
  scale_button: ['Scale', 'Steps through the scales Steps snaps to.'],
  rate: ['Rate', 'Beats a minute.'],
  deja_vu: ['Déjà vu', 'To the middle: new, then caught in a loop. Past it: the loop shuffled.'],
  spread: ['Spread', 'One value, then a bell, then even, then only the ends.'],
  jitter: ['Jitter', 'How far beats stray from their time.'],
  t_bias: ['Rhythm bias', 'Leans the rhythm towards T1 or T3.'],
  x_bias: ['Bias', 'Leans the voltages low or high.'],
  steps: ['Steps', 'Smooth below the middle; above it, fewer and fewer notes.'],
  t_loop: ['Loop rhythm', 'Whether Déjà vu holds the rhythm.'],
  x_loop: ['Loop voltages', 'Whether Déjà vu holds the voltages.'],
  length: ['Length', 'How many steps the loop is.'],
  rate_cv: ['Rate CV', 'Doubles the rate per unit.'],
  t_bias_cv: ['Rhythm bias CV', 'Added to rhythm bias.'],
  jitter_cv: ['Jitter CV', 'Added to Jitter.'],
  deja_cv: ['Déjà vu CV', 'Added to Déjà vu.'],
  steps_cv: ['Steps CV', 'Added to Steps.'],
  spread_cv: ['Spread CV', 'Added to Spread.'],
  x_bias_cv: ['Bias CV', 'Added to Bias.'],
  t_clock: ['Clock', 'Keeps time in place of Rate.'],
  reset: ['Reset', 'Back to the first step of the loops.'],
  x_clock: ['Voltage clock', 'Steps all three voltages, in place of their own gates.'],
  t1: ['T1', 'One rhythm.'],
  t2: ['T2', 'The steady clock.'],
  t3: ['T3', 'The other rhythm.'],
  y: ['Y', 'A slow smooth wander.'],
  x1: ['X1', 'A voltage that moves with T1.'],
  x2: ['X2', 'One that moves with T2.'],
  x3: ['X3', 'One that moves with T3.'],
};

const label = (id: string, text: string, x: number, y: number, size = 9) =>
  ({ id, kind: 'label', text, x, y, size }) as const;

/** A pebble: an oval of dots, where it lies and how large. */
const stones = [
  [82, 92, 11, 9],
  [188, 90, 12, 9],
  [86, 128, 8, 6],
  [184, 126, 9, 7],
  [135, 76, 7, 5],
] as const;

const knobs = [
  {
    id: 'rate',
    text: 'rate',
    x: 40,
    y: 108,
    size: 38,
    cap: 'signal',
    min: 30,
    max: 480,
    default: 120,
    curve: 'exp',
    format: 'whole',
  },
  {
    id: 'deja_vu',
    text: 'déjà vu',
    x: 135,
    y: 108,
    size: 40,
    cap: 'teal',
    min: 0,
    max: 1,
    default: 0,
  },
  {
    id: 'spread',
    text: 'spread',
    x: 230,
    y: 108,
    size: 38,
    cap: 'mustard',
    min: 0,
    max: 1,
    default: 0.5,
  },
  { id: 'jitter', text: 'jitter', x: 28, y: 164, size: 26, min: 0, max: 1, default: 0 },
  { id: 't_bias', text: 'bias', x: 72, y: 164, size: 26, min: 0, max: 1, default: 0.5 },
  { id: 'x_bias', text: 'bias', x: 198, y: 164, size: 26, min: 0, max: 1, default: 0.5 },
  { id: 'steps', text: 'steps', x: 242, y: 164, size: 26, min: 0, max: 1, default: 0.7 },
  {
    id: 'length',
    text: 'length',
    x: 135,
    y: 191,
    size: 24,
    min: 1,
    max: 16,
    default: 8,
    format: 'whole',
  },
] as const;

/** The four choosers across the top: where, and what each of three is called. */
const choosers = [
  { id: 't_range', x: 34, names: ['×1', '×4', '÷4'] },
  { id: 't_model', x: 96, names: ['coin', 'ratio', 'drum'] },
  { id: 'x_range', x: 174, names: ['2', '5', '±5'] },
  { id: 'x_mode', x: 236, names: ['same', 'odd', 'tilt'] },
] as const;

const scales = ['maj', 'min', 'pent', 'pelog', 'bhairav', 'shri'] as const;

/** Each button's chooser, and how many it steps through. */
const picked = [
  ['t_range', 3],
  ['t_model', 3],
  ['x_range', 3],
  ['x_mode', 3],
  ['scale', 6],
] as const;

/** Seven columns, as many as there are outputs. */
const column = (index: number) => 22 + index * 37.7;

const upper = [
  'rate_cv',
  't_bias_cv',
  'jitter_cv',
  'deja_cv',
  'steps_cv',
  'spread_cv',
  'x_bias_cv',
] as const;
const upperNames = ['rate', 'bias', 'jitter', 'déjà', 'steps', 'spread', 'bias'];
const lower = [
  ['t_clock', 'clock', 0],
  ['reset', 'reset', 1],
  ['x_clock', 'x clock', 6],
] as const;

const outs = ['t1', 't2', 't3', 'y', 'x1', 'x2', 'x3'] as const;
const voices = [1, 2, 3] as const;

/** Random rhythms and voltages that can loop, after Marbles by Mutable Instruments. */
export const pebbles: ModuleSpec = withParts(parts)({
  id: 'Nada Instruments:Pebbles',
  name: 'Pebbles',
  manual: `## Getting started

Patch a **T** output to a voice’s trigger and an **X** output to its pitch or another CV destination. Set **Rate**, **Rhythm**, **Spread**, and **Steps** to shape what comes out.

Enable the rhythm or voltage loop and turn **Déjà vu** towards the middle to catch a repeating pattern; turn further to shuffle it. External clocks can drive the rhythms and voltages.`,
  creator: 'Nada Instruments',
  description: 'Random rhythms and voltages, shaped, and caught in a loop or shuffled.',
  label: '',
  category: 'Sequencers',
  tags: ['random', 'rhythm', 'gate'],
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
      width: index % 2 === 0 ? 1.4 : 1,
    })),
    {
      id: 'outputs',
      kind: 'decal',
      shape: 'square',
      x: 135,
      y: 342,
      size: 264,
      height: 40,
      rounding: 40,
      color: 'coal',
    },
    { id: 'mark', kind: 'decal', shape: 'paisley', x: 88, y: 10, size: 12, turn: -12 },
    { ...label('title', 'pebbles', 123, 10, 15), style: 'deco' },
    { ...label('kind', 'random', 170, 12, 9), style: 'deco' },
    { ...label('maker', 'Nada Instruments', 135, 372, 9), style: 'deco' },
    ...choosers.flatMap(({ id, x, names }): ModuleSpec['controls'] => [
      { id: `${id}_button`, kind: 'button', size: 20, x, y: 36 },
      ...names.flatMap((name, index): ModuleSpec['controls'] => [
        {
          id: `${id}_lamp${index + 1}`,
          kind: 'led',
          essential: true,
          x: x - 19 + index * 19,
          y: 55,
          size: 6,
          color: 'moss',
        },
        label(`${id}_name${index + 1}`, name, x - 19 + index * 19, 66, 7),
      ]),
    ]),
    ...knobs.flatMap(({ text, ...knob }): ModuleSpec['controls'] => [
      { ...knob, kind: 'knob' },
      label(`${knob.id}_name`, text, knob.x, knob.y + knob.size / 2 + 11, 8),
    ]),
    {
      id: 't_loop',
      kind: 'button',
      shape: 'square',
      mode: 'toggle',
      default: true,
      size: 18,
      x: 116,
      y: 154,
    },
    {
      id: 'x_loop',
      kind: 'button',
      shape: 'square',
      mode: 'toggle',
      default: true,
      size: 18,
      x: 154,
      y: 154,
    },
    label('t_loop_name', 't', 101, 154, 9),
    label('x_loop_name', 'x', 169, 154, 9),
    ...scales.flatMap((name, index): ModuleSpec['controls'] => [
      {
        id: `scale_lamp${index + 1}`,
        kind: 'led',
        essential: true,
        x: 24 + index * 36,
        y: 225,
        size: 6,
        color: 'moss',
      },
      label(`scale_name${index + 1}`, name, 24 + index * 36, 237, 7),
    ]),
    { id: 'scale_button', kind: 'button', size: 20, x: 246, y: 228 },
    ...upper.flatMap((id, index): ModuleSpec['controls'] => [
      { id, kind: 'jack', dir: 'in', x: column(index), y: 261 },
      label(`${id}_name`, upperNames[index]!, column(index), 278, 7),
    ]),
    ...lower.flatMap(([id, name, index]): ModuleSpec['controls'] => [
      { id, kind: 'jack', dir: 'in', x: column(index), y: 297 },
      label(`${id}_name`, name, column(index), 314, 7),
    ]),
    ...outs.flatMap((id, index): ModuleSpec['controls'] => [
      { ...label(`${id}_name`, id, column(index) - 4, 328, 7), color: 'chalk' },
      {
        id: `${id}_lamp`,
        kind: 'led',
        behaviour: 'bipolar',
        x: column(index) + 9,
        y: 328,
        size: 5,
        color: 'moss',
        negative: 'signal',
      },
      { id, kind: 'jack', dir: 'out', x: column(index), y: 347 },
    ]),
  ],
  // The rhythm keeps time and throws its own dice. Each voltage has chance thrown
  // at its gate, a shape for it, and a terrace; Y is a slow one of its own.
  nodes: [
    ...choosers.map(({ id }, index): ModuleSpec['nodes'][number] => ({
      id: `${id}_pick`,
      type: 'chooser',
      params: { count: 3 },
      x: 144,
      y: 20 + index * 110,
    })),
    { id: 'scale_pick', type: 'chooser', params: { count: 6 }, x: 144, y: 460 },
    { id: 'time', type: 'rhythm', params: { range: 0 }, x: 300, y: 20 },
    { id: 'leans', type: 'firmware', code: leanCode, x: 300, y: 300 },
    ...voices.flatMap((n): ModuleSpec['nodes'] => [
      { id: `dice${n}`, type: 'chance', x: 456, y: n * 130 - 110 },
      {
        id: `shape${n}`,
        type: 'distribution',
        params: { lean: 0, range: 0 },
        x: 612,
        y: n * 130 - 110,
      },
      {
        id: `stairs${n}`,
        type: 'terrace',
        params: { lean: 0, scale: 0 },
        x: 768,
        y: n * 130 - 110,
      },
    ]),
    { id: 'slower', type: 'clockDivider', x: 456, y: 420 },
    { id: 'slowest', type: 'clockDivider', x: 456, y: 520 },
    { id: 'dice_y', type: 'chance', params: { looped: 0 }, x: 612, y: 420 },
    { id: 'shape_y', type: 'distribution', params: { spread: 0.67, range: 2 }, x: 768, y: 420 },
    { id: 'stairs_y', type: 'terrace', params: { steps: 0 }, x: 924, y: 420 },
  ],
  wires: [
    ...picked.map(([id]): ModuleSpec['wires'][number] => [`${id}_button`, `${id}_pick.a`]),
    ...picked.flatMap(([id, count]): ModuleSpec['wires'] =>
      Array.from({ length: count }, (_, index) => [
        `${id}_pick.lamp${index + 1}`,
        `${id}_lamp${index + 1}`,
      ]),
    ),
    ['t_range_pick.out', 'time.range'],
    ['t_model_pick.out', 'time.model'],

    ['rate', 'time.rate'],
    ['rate_cv', 'time.pitch'],
    ['jitter', 'time.jitter'],
    ['jitter_cv', 'time.jitter'],
    ['t_bias', 'time.bias'],
    ['t_bias_cv', 'time.bias'],
    ['deja_vu', 'time.deja'],
    ['deja_cv', 'time.deja'],
    ['t_loop', 'time.looped'],
    ['length', 'time.length'],
    ['t_clock', 'time.clock'],
    ['reset', 'time.reset'],
    ['time.t1', 't1'],
    ['time.t2', 't2'],
    ['time.t3', 't3'],
    ['time.t1', 't1_lamp'],
    ['time.t2', 't2_lamp'],
    ['time.t3', 't3_lamp'],

    ['x_mode_pick.out', 'leans.in1'],
    ...voices.flatMap((n): ModuleSpec['wires'] => [
      [`time.t${n}`, `dice${n}.clock`],
      ['x_clock', `dice${n}.lead`],
      ['reset', `dice${n}.reset`],
      ['length', `dice${n}.length`],
      ['deja_vu', `dice${n}.deja`],
      ['deja_cv', `dice${n}.deja`],
      ['x_loop', `dice${n}.looped`],
      [`dice${n}.a`, `shape${n}.in`],
      ['spread', `shape${n}.spread`],
      ['spread_cv', `shape${n}.spread`],
      ['x_bias', `shape${n}.bias`],
      ['x_bias_cv', `shape${n}.bias`],
      ['x_range_pick.out', `shape${n}.range`],
      [`leans.out${n}`, `shape${n}.lean`],
      [`shape${n}.out`, `stairs${n}.in`],
      ['steps', `stairs${n}.steps`],
      ['steps_cv', `stairs${n}.steps`],
      [`leans.out${n}`, `stairs${n}.lean`],
      ['scale_pick.out', `stairs${n}.scale`],
      [`stairs${n}.out`, `x${n}`],
      [`stairs${n}.out`, `x${n}_lamp`],
    ]),

    // Y moves a sixteenth as often as the clock.
    ['time.t2', 'slower.clock'],
    ['slower.div8', 'slowest.clock'],
    ['slowest.div2', 'dice_y.clock'],
    ['dice_y.a', 'shape_y.in'],
    ['shape_y.out', 'stairs_y.in'],
    ['stairs_y.out', 'y'],
    ['stairs_y.out', 'y_lamp'],
  ],
});
