import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';

/* One sine, tapped at every quarter of its turn. */
const code = `// @in1 Rate CV
// @p1 Rate
// @out1 0
// @out2 90
// @out3 180
// @out4 270

let phase = 0;

return () => {
  // The CV at 1 per doubling.
  phase = (phase + (p[0] * 2 ** inputs[0]) / sampleRate) % 1;
  for (let tap = 0; tap < 4; tap++) out[tap] = Math.sin(2 * Math.PI * (phase - tap / 4));
};
`;

/** The four taps, left to right, each a quarter turn behind the one before. */
const taps = [
  { number: 1, text: '0°', x: 17 },
  { number: 2, text: '90°', x: 46 },
  { number: 3, text: '180°', x: 74 },
  { number: 4, text: '270°', x: 103 },
] as const;

const parts: PartTexts = {
  rate: ['Rate', 'How long a swell takes, from half a minute to twenty a second.'],
  cv: ['Rate CV', 'Moves the rate: up by 1 doubles it.'],
  ...Object.fromEntries(
    taps.map(({ number, text }) => [`out${number}`, [text, `The sine, ${text} on.`] as const]),
  ),
};

/*
 * The water is one breaking wave. Behind it, a steady light for the deep, and a
 * light per tap above and below, so that the swell is seen to travel.
 */
const water = [
  'M0 40C20 40 30 6 62 2C90 0 106 18 98 34C92 45 76 41 79 29',
  'C68 33 66 50 83 57C98 63 112 52 120 44V135H0Z',
].join('');

const lights: ModuleSpec['controls'] = [
  { id: 'deep', kind: 'led', x: 60, y: 325, size: 28, color: 'cobalt', behind: 'water' },
  ...taps.map(({ number }): ModuleSpec['controls'][number] => ({
    id: `crest${number}`,
    kind: 'led',
    x: 15 + (number - 1) * 30,
    y: 262,
    size: 11,
    color: 'slate',
    behind: 'water',
  })),
  // The same taps lower down, a place further on.
  ...taps.map(({ number }): ModuleSpec['controls'][number] => ({
    id: `under${number}`,
    kind: 'led',
    x: 15 + (number % 4) * 30,
    y: 318,
    size: 13,
    color: 'cobalt',
    behind: 'water',
  })),
];

const printing: ModuleSpec['controls'] = [
  { id: 'water', kind: 'line', x: 0, y: 228, d: water, width: 0, filled: true },
  ...lights,
  // Gold along the water, and two swells further down.
  {
    id: 'surf',
    kind: 'line',
    x: 0,
    y: 228,
    d: 'M0 40C20 40 30 6 62 2C90 0 106 18 98 34C92 45 76 41 79 29C68 33 66 50 83 57C98 63 112 52 120 44',
    width: 1.2,
  },
  {
    id: 'swell1',
    kind: 'line',
    x: 0,
    y: 300,
    d: 'M0 8C15 -2 30 -2 45 8S75 18 90 8S112 0 120 4',
    width: 0.8,
  },
  {
    id: 'swell2',
    kind: 'line',
    x: 0,
    y: 336,
    d: 'M0 4C15 14 30 14 45 4S75 -6 90 4S112 12 120 8',
    width: 0.8,
  },
  {
    id: 'ring',
    kind: 'line',
    x: 60,
    y: 72,
    d: 'M-29 0a29 29 0 1 0 58 0a29 29 0 1 0 -58 0Z',
    width: 1.5,
  },
  { id: 'rate_name', kind: 'label', text: 'rate', x: 98, y: 100, size: 8 },
  { id: 'cv_name', kind: 'label', text: 'cv', x: 84, y: 128, size: 8 },
  ...taps.map(({ number, text, x }): ModuleSpec['controls'][number] => ({
    id: `name${number}`,
    kind: 'label',
    text,
    x,
    y: 192,
    size: 7,
  })),
];

/** A slow sine in four phases, over water that its own light moves. */
export const swell: ModuleSpec = withParts(parts)({
  id: 'Organic Ambiance:Swell',
  name: 'Swell',
  manual: `## Getting started

Patch a phase output to a modulation input and set **Rate**. The four outputs are the same sine wave at different phases.

Try opposite phases, **0°** and **180°**, on two destinations. **Rate CV** changes their shared speed.`,
  creator: 'Organic Ambiance',
  description: 'A slow sine LFO in four phases, with a wave lit from behind.',
  label: 'swell',
  category: 'Modulation',
  tags: ['lfo', 'quadrature', 'modulation'],
  hp: 8,
  color: 'coal',
  finish: 'gilt',
  controls: [
    ...printing,
    {
      id: 'rate',
      kind: 'knob',
      x: 60,
      y: 72,
      size: 44,
      min: 0.03,
      max: 20,
      default: 0.35,
      curve: 'exp',
      format: 'hz',
    },
    { id: 'cv', kind: 'jack', dir: 'in', x: 60, y: 128 },
    ...taps.map(({ number, x }): ModuleSpec['controls'][number] => ({
      id: `out${number}`,
      kind: 'jack',
      dir: 'out',
      x,
      y: 172,
    })),
  ],
  // A lamp only takes how strong a signal is, so each tap is lifted above zero
  // for it: half of it, and a half more.
  nodes: [
    { id: 'lfo', type: 'firmware', code },
    { id: 'half', type: 'constantSource', params: { offset: 0.5 } },
    ...taps.map(({ number }): ModuleSpec['nodes'][number] => ({
      id: `lift${number}`,
      type: 'gain',
      params: { gain: 0.5 },
    })),
  ],
  wires: [
    ['cv', 'lfo.in1'],
    ['rate', 'lfo.p1'],
    ['half.out', 'deep'],
    ...taps.flatMap(({ number }): ModuleSpec['wires'] => [
      [`lfo.out${number}`, `out${number}`],
      [`lfo.out${number}`, `lift${number}.in`],
      [`lift${number}.out`, `crest${number}`],
      ['half.out', `crest${number}`],
      [`lift${number}.out`, `under${number}`],
      ['half.out', `under${number}`],
    ]),
  ],
});
