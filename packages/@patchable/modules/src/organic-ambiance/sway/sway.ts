import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { swayBodyCode } from './sway-body-code.js';
import { swayLightCode } from './sway-light-code.js';
import { swaySpiral } from './sway-spiral.js';

/* The jacks in a row, and what each is fed by. The pitch sits beside the strike that renews it. */
const outputs = [
  { id: 'lean', from: 'body.out1', x: 19, gate: false },
  { id: 'lift', from: 'body.out2', x: 47, gate: false },
  { id: 'stir', from: 'body.out3', x: 75, gate: false },
  { id: 'pitch', from: 'tune.out', x: 103, gate: false },
  { id: 'strike', from: 'body.out4', x: 131, gate: true },
];

/** The buttons that strike: every one there is a gate for. */
const buttons = ['a', 'b', 'x', 'y', 'l1', 'r1', 'l3', 'r3', 'up', 'down', 'left', 'right'];

/* A light on each side of the coil, which the body's lean moves between. */
const sides = [
  { id: 'east', from: 'out1', x: 124, y: 186, size: 15, color: 'teal' },
  { id: 'north', from: 'out2', x: 84, y: 150, size: 14, color: 'teal' },
  { id: 'west', from: 'out3', x: 22, y: 240, size: 18, color: 'teal' },
  { id: 'south', from: 'out4', x: 72, y: 276, size: 17, color: 'teal' },
] as const;

const lights: Control[] = [
  { id: 'deep', kind: 'led', x: 75, y: 220, size: 38, color: 'cobalt', behind: 'water' },
  ...sides.map(({ id, x, y, size, color }): Control => ({
    id,
    kind: 'led',
    x,
    y,
    size,
    color,
    behind: 'water',
  })),
  {
    id: 'spark',
    kind: 'led',
    x: swaySpiral.heart.x,
    y: swaySpiral.heart.y,
    size: 13,
    color: 'bone',
    behind: 'water',
  },
];

const printing: Control[] = [
  { id: 'water', kind: 'line', x: 0, y: 0, d: swaySpiral.band, width: 0, filled: true },
  ...lights,
  { id: 'surf', kind: 'line', x: 0, y: 0, d: swaySpiral.outer, width: 1.1 },
  { id: 'shore', kind: 'line', x: 0, y: 0, d: swaySpiral.inner, width: 0.5 },
  {
    id: 'ring',
    kind: 'line',
    x: 75,
    y: 62,
    d: 'M-26 0a26 26 0 1 0 52 0a26 26 0 1 0 -52 0Z',
    width: 1.2,
  },
  { id: 'weight_name', kind: 'label', text: 'weight', x: 122, y: 82, size: 8 },
];

const parts: PartTexts = {
  weight: ['Weight', 'How heavy the body is: quick and nervous to slow and syrupy.'],
  lean: ['Lean', 'Where the body is from left to right, -1 to 1.'],
  lift: ['Lift', 'Where the body is from down to up, -1 to 1.'],
  stir: ['Stir', 'Builds while the body is kept moving and fades when it rests, 0 to 1.'],
  pitch: [
    'Pitch',
    'A base drawn at random with each strike, with lift on top: 1 per octave, in semitones.',
  ],
  strike: ['Strike', 'Up while any button is held.'],
};

/** A game controller played as one body of light, pushed about by its sticks. */
export const sway: ModuleSpec = withParts(parts)({
  id: 'Organic Ambiance:Sway',
  name: 'Sway',
  manual: `## Getting started

Connect a game controller and press any of its buttons. Patch **pitch** to an oscillator’s V/Oct input, **strike** to an envelope and **lean** to a filter, and turn **weight** to taste.

Either stick pushes the body of light. It lags behind, swings past and settles. Pull a **trigger** to hold it where it is.

**Stir** builds while you keep it moving. **Strike** is up while any button other than a trigger is held.

Each strike draws a new base for **pitch**, a few semitones around middle ground, and **lift** moves it up or down an octave. Patch it through a quantiser to keep it to a scale.`,
  creator: 'Organic Ambiance',
  description: 'Expression from a game controller: one weighted body of light to push about.',
  label: 'sway',
  category: 'Modulation',
  tags: ['gamepad', 'controller', 'expression', 'cv', 'gate'],
  hp: 10,
  color: 'coal',
  finish: 'gilt',
  controls: [
    ...printing,
    {
      id: 'weight',
      kind: 'knob',
      x: 75,
      y: 62,
      size: 40,
      min: 0,
      max: 1,
      default: 0.35,
    },
    { id: 'screen', kind: 'display', x: 75, y: 105, size: 116, height: 17 },
    ...outputs.flatMap(({ id, x, gate }): Control[] => [
      { id, kind: 'jack', dir: 'out', x, y: 326, gate },
      { id: `${id}_name`, kind: 'label', text: id, x, y: 349, size: 7.5 },
    ]),
  ],
  nodes: [
    { id: 'pad', type: 'gamepad' },
    { id: 'body', type: 'firmware', code: swayBodyCode },
    { id: 'light', type: 'firmware', code: swayLightCode },
    { id: 'still', type: 'constantSource', params: { offset: 0.55 } },
    // A new base pitch with each strike, up to a few semitones either way.
    { id: 'chance', type: 'noise' },
    { id: 'base', type: 'sampleHold' },
    { id: 'spread', type: 'gain', params: { gain: 0.35 } },
    // Whole semitones only, so that what comes out is in tune; any scale can follow.
    { id: 'tune', type: 'quantiser' },
  ],
  wires: [
    // What arrives at an input together is added.
    ['pad.lx', 'body.in1'],
    ['pad.rx', 'body.in1'],
    ['pad.ly', 'body.in2'],
    ['pad.ry', 'body.in2'],
    ['pad.l2', 'body.in3'],
    ['pad.r2', 'body.in3'],
    ...buttons.map((name): [string, string] => [`pad.${name}`, 'body.in4']),
    ['weight', 'body.p1'],
    ['pad.view', 'screen'],
    ...outputs.map(({ id, from }): [string, string] => [from, id]),
    ['chance.out', 'base.in'],
    ['body.out4', 'base.trigger'],
    ['base.out', 'spread.in'],
    // The base, with the lift on top.
    ['spread.out', 'tune.in'],
    ['body.out2', 'tune.in'],
    ['body.out1', 'light.in1'],
    ['body.out2', 'light.in2'],
    ['body.out3', 'light.in3'],
    ...sides.map(({ id, from }): [string, string] => [`light.${from}`, id]),
    ['still.out', 'deep'],
    ['body.out3', 'spark'],
    ['body.out4', 'spark'],
  ],
});
