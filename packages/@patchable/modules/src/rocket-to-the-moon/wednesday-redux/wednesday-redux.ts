import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { brain } from './brain.js';
import { net } from './net.js';

const parts: PartTexts = {
  clock: ['Clock', 'A clock to keep time with: each pulse is a tick.'],
  tempo: ['Tempo', 'Beats per minute, while nothing is at Clock.'],
  reset: ['Reset', 'Back to the start of the loop.'],
  way: ['Way', 'How the loop is made: ten ways, from rolling trance to chance.'],
  scale: ['Scale', 'The notes the loop uses.'],
  ticks: ['Ticks', 'Ticks to a beat.'],
  beats: ['Beats', 'Beats to a loop.'],
  x: ['X', 'Shapes the loop, as each way has it.'],
  y: ['Y', 'Shapes the loop too.'],
  density: ['!', 'How many of the ticks sound.'],
  x_cv: ['X CV', 'Added to X.'],
  y_cv: ['Y CV', 'Added to Y.'],
  density_cv: ['! CV', 'Added to !.'],
  tick: ['Tick', 'A pulse on each tick.'],
  beat: ['Beat', 'A pulse on each beat.'],
  loop: ['Loop', 'A pulse as the loop starts.'],
  acc: ['Accent', 'On with the gate for stressed notes.'],
  note: ['Note', 'The pitch, 1 per octave, from the root at 0.'],
  gate: ['Gate', 'On while a note sounds.'],
  vel: ['Velocity', 'How hard the note is played, 0 to 1.'],
};

/** The four selectors, two by two, each with a screen that names where it stands. */
const selectors = [
  {
    id: 'way',
    x: 34,
    y: 104,
    chosen: 'stomp',
    options: [
      ['trance', 'Trance'],
      ['stomp', 'Stomp'],
      ['markov', 'Markov'],
      ['wobble', 'Wobble'],
      ['arp', 'Arp'],
      ['frenzy', 'Frenzy'],
      ['lazy', 'Lazy'],
      ['walk', 'Walk'],
      ['easy', 'Easy'],
      ['chance', 'Chance'],
    ],
  },
  {
    id: 'scale',
    x: 175,
    y: 104,
    chosen: 'min',
    options: [
      ['maj', 'Major'],
      ['min', 'Minor'],
      ['dor', 'Dorian'],
      ['blu', 'Blues'],
      ['pen', 'Penta'],
      ['chr', 'Chrom'],
      ['maj3', 'Maj 3'],
      ['min3', 'Min 3'],
    ],
  },
  {
    id: 'ticks',
    x: 34,
    y: 146,
    chosen: '4',
    options: [
      ['2', '2'],
      ['3', '3'],
      ['4', '4'],
      ['5', '5'],
    ],
  },
  {
    id: 'beats',
    x: 175,
    y: 146,
    chosen: '4',
    options: [
      ['4', '4'],
      ['8', '8'],
      ['16', '16'],
      ['32', '32'],
    ],
  },
] as const;

/** What shapes the loop, in a row, each with its CV hung below. */
const shapers = [
  { id: 'x', text: 'X', x: 55, start: 0.5 },
  { id: 'y', text: 'Y', x: 135, start: 0.5 },
  { id: 'density', text: '!', x: 215, start: 0.7 },
] as const;

/** The outputs in a row, and whether each is a pulse and has a lamp. */
const outputs = [
  { id: 'tick', text: 'Tick', gate: true, lamp: true },
  { id: 'beat', text: 'Beat', gate: true, lamp: true },
  { id: 'loop', text: 'Loop', gate: true, lamp: true },
  { id: 'acc', text: 'Acc', gate: true, lamp: true },
  { id: 'note', text: 'Note', gate: false, lamp: false },
  { id: 'gate', text: 'Gate', gate: true, lamp: true },
  { id: 'vel', text: 'Vel', gate: false, lamp: false },
].map((output, index) =>
  // Evenly across the panel.
  Object.assign({ x: 20 + Math.round(index * 38.4), y: 326 }, output),
);

const name = { kind: 'label', size: 7 } as const;

/** The band of triangles swept across the ground, and the name. */
const printed: Control[] = [
  { kind: 'line', id: 'net', x: 0, y: 0, d: net, width: 0.9, color: 'graphite' },
  { kind: 'label', id: 'title', text: 'wednesday', x: 135, y: 29, size: 18, style: 'deco' },
  { kind: 'label', id: 'kind', text: 'redux', x: 135, y: 49, size: 10, color: 'bone' },
];

const timing: Control[] = [
  { kind: 'jack', id: 'clock', dir: 'in', x: 30, y: 38, gate: true, style: 'knurled' },
  { ...name, id: 'clock_name', text: 'Clock', x: 30, y: 62 },
  {
    kind: 'knob',
    id: 'tempo',
    x: 135,
    y: 122,
    min: 40,
    max: 240,
    default: 120,
    curve: 'exp',
    format: 'whole',
    size: 30,
    cap: 'graphite',
  },
  { ...name, id: 'tempo_name', text: 'Tempo', x: 135, y: 146 },
  { kind: 'jack', id: 'reset', dir: 'in', x: 240, y: 38, gate: true, style: 'knurled' },
  { ...name, id: 'reset_name', text: 'Reset', x: 240, y: 62 },
];

const choosing = selectors.flatMap(({ id, x, y, chosen, options }): Control[] => [
  {
    kind: 'switch',
    id,
    appearance: 'rotary',
    options: options.map(([option]) => option),
    labels: options.map(([, label]) => label),
    default: chosen,
    x,
    y,
    size: 24,
    cap: 'graphite',
  },
  {
    kind: 'display',
    id: `${id}_screen`,
    x: x + 44,
    y: y - 3,
    size: 58,
    height: 17,
    color: 'signal',
  },
  { ...name, id: `${id}_name`, text: id, x: x + 44, y: y + 14, color: 'bone' },
]);

const shaping = shapers.flatMap(({ id, text, x, start }): Control[] => [
  {
    kind: 'line',
    id: `${id}_stem`,
    x: 0,
    y: 0,
    d: `M ${x} 235 L ${x} 251 M ${x - 15} 266 a 15 15 0 1 0 30 0 a 15 15 0 1 0 -30 0`,
    width: 1.5,
    color: 'bone',
  },
  {
    kind: 'knob',
    id,
    x,
    y: 212,
    min: 0,
    max: 1,
    default: start,
    size: 40,
    style: 'skirted',
    cap: 'signal',
  },
  { kind: 'label', id: `${id}_name`, text, x: x + 24, y: 246, size: 14 },
  { kind: 'jack', id: `${id}_cv`, dir: 'in', x, y: 266, style: 'knurled' },
]);

const sending = outputs.flatMap(({ id, text, x, y, gate, lamp }): Control[] => {
  const jack: Control = { kind: 'jack', id, dir: 'out', x, y, gate, style: 'knurled' };
  const named: Control = { ...name, id: `${id}_name`, text, x, y: y + 20, plate: true };
  const light: Control = {
    kind: 'led',
    id: `${id}_lamp`,
    x: x + 15,
    y: y - 14,
    size: 7,
    color: 'signal',
  };

  return lamp ? [jack, named, light] : [jack, named];
});

/* The sequencer has four outputs, so four of its signals come as one number. */
const unpack = `// @in1 Pulses
return () => {
  const n = Math.round(inputs[0] * 16);
  for (let i = 0; i < 4; i++) out[i] = (n >> i) & 1;
};
`;

/** What the sequencer is told, in the order of its eight values. */
const values = ['x', 'y', 'density', 'tempo', 'way', 'scale', 'ticks', 'beats'];

/**
 * A generative sequencer in tribute to Tuesday by This is Not Rocket Science:
 * nothing is written in, and X, Y and ! shape a loop that stays the same until
 * they move. Its ways of making one are adapted from Tuesday's firmware.
 */
export const wednesdayRedux: ModuleSpec = withParts(parts)({
  id: 'Rocket to the Moon:Wednesday Redux',
  name: 'Wednesday Redux',
  manual: `## Getting started

Patch **Note** to an oscillator’s V/Oct input and **Gate** to an envelope. Choose a **Way** and **Scale**, then turn **X**, **Y**, and **!** to shape the pattern.

Set Tempo or provide an external **Clock**. Ticks and beats determine the loop; **Reset**, **Tick**, **Beat**, and **Loop** help synchronize other modules.`,
  creator: 'Rocket to the Moon',
  description:
    'Generative sequencer, a tribute to Tuesday by This is Not Rocket Science, with algorithms adapted from its open firmware.',
  label: '',
  category: 'Sequencers',
  tags: ['sequencer', 'generative', 'melody'],
  hp: 18,
  color: 'coal',
  finish: 'machined',
  controls: [...printed, ...timing, ...choosing, ...shaping, ...sending],
  nodes: [
    { id: 'sequencer', type: 'firmware', code: brain, x: 180, y: 20 },
    { id: 'pulses', type: 'firmware', code: unpack, x: 380, y: 20 },
  ],
  wires: [
    ['clock', 'sequencer.in1'],
    ['reset', 'sequencer.in2'],
    ...values.map((value, index): [string, string] => [value, `sequencer.p${index + 1}`]),
    ['x_cv', 'sequencer.p1'],
    ['y_cv', 'sequencer.p2'],
    ['density_cv', 'sequencer.p3'],
    ...selectors.map(({ id }): [string, string] => [id, `${id}_screen`]),
    ['sequencer.out1', 'note'],
    ['sequencer.out2', 'vel'],
    ['sequencer.out3', 'gate'],
    ['sequencer.out3', 'gate_lamp'],
    ['sequencer.out4', 'pulses.in1'],
    ['pulses.out1', 'acc'],
    ['pulses.out2', 'tick'],
    ['pulses.out3', 'beat'],
    ['pulses.out4', 'loop'],
    ['pulses.out1', 'acc_lamp'],
    ['pulses.out2', 'tick_lamp'],
    ['pulses.out3', 'beat_lamp'],
    ['pulses.out4', 'loop_lamp'],
  ],
});
