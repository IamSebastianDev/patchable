import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { swayBodyCode } from './sway-body-code.js';
import { swayLightCode } from './sway-light-code.js';
import { swayNotesCode } from './sway-notes-code.js';
import { swayScales } from './sway-scales.js';
import { swaySpiral } from './sway-spiral.js';

/* The jacks in a row, and what each is fed by: two from the sticks, two from the buttons. */
const outputs = [
  { id: 'lean', from: 'body.out1', x: 30, gate: false },
  { id: 'lift', from: 'body.out2', x: 70, gate: false },
  { id: 'pitch', from: 'tuning.out1', x: 110, gate: false },
  { id: 'strike', from: 'notes.gate', x: 150, gate: true },
];

/**
 * The buttons in the order the scales list their notes: the D-pad and then the
 * face buttons, both taken round from the left, then the triggers and shoulders.
 */
const buttons = ['left', 'down', 'right', 'up', 'x', 'a', 'b', 'y', 'l2', 'l1', 'r1', 'r2'];

/* A lamp and a name for each scale, in a row under the button that steps through them. */
const scales: Control[] = swayScales.flatMap(({ id }, index): Control[] => {
  const x = 25 + index * 26;

  return [
    { id: `scale${index + 1}`, kind: 'led', essential: true, x, y: 127, size: 6, color: 'bone' },
    { id: `scale${index + 1}_name`, kind: 'label', text: id, x, y: 141, size: 7 },
  ];
});

const { heart } = swaySpiral;

/* A light on each side of the coil, which the body's lean moves between. */
const sides = [
  { id: 'east', from: 'out1', x: heart.x + 46, y: heart.y - 6, size: 15 },
  { id: 'north', from: 'out2', x: heart.x + 6, y: heart.y - 42, size: 14 },
  { id: 'west', from: 'out3', x: heart.x - 62, y: heart.y + 46, size: 18 },
  { id: 'south', from: 'out4', x: heart.x - 6, y: heart.y + 84, size: 17 },
];

/* A light for each button, which climb the coil in the order of the notes they stand for. */
const keys = buttons.map((button, index) => ({
  id: `key${index + 1}`,
  button,
  ...swaySpiral.along(index / (buttons.length - 1)),
}));

const lights: Control[] = [
  {
    id: 'deep',
    kind: 'led',
    x: heart.x,
    y: heart.y + 28,
    size: 38,
    color: 'cobalt',
    behind: 'water',
  },
  ...sides.map(({ id, x, y, size }): Control => ({
    id,
    kind: 'led',
    x,
    y,
    size,
    color: 'teal',
    behind: 'water',
  })),
  ...keys.map(({ id, x, y }): Control => ({
    id,
    kind: 'led',
    x,
    y,
    size: 7,
    color: 'bone',
    behind: 'water',
  })),
];

const printing: Control[] = [
  { id: 'water', kind: 'line', x: 0, y: 0, d: swaySpiral.band, width: 0, filled: true },
  ...lights,
  { id: 'surf', kind: 'line', x: 0, y: 0, d: swaySpiral.outer, width: 1.1 },
  { id: 'shore', kind: 'line', x: 0, y: 0, d: swaySpiral.inner, width: 0.5 },
];

const parts: PartTexts = {
  weight: ['Weight', 'How heavy the body is: quick and nervous to slow and syrupy.'],
  scale: [
    'Scale',
    `Steps through the scales the buttons play, as a click of the right stick does: ${swayScales.map(({ name }) => name).join(', ')}.`,
  ],
  lean: ['Lean', 'Where the body is from left to right, -1 to 1.'],
  lift: ['Lift', 'Where the body is from down to up, -1 to 1.'],
  pitch: ['Pitch', 'The note of the last button pressed, 1 per octave from middle C.'],
  strike: ['Strike', 'Up while a button is held, and struck anew by each one pressed.'],
};

/** A game controller played as one body of light, pushed about by its sticks. */
export const sway: ModuleSpec = withParts(parts)({
  id: 'Organic Ambiance:Sway',
  name: 'Sway',
  manual: `## Getting started

Connect a game controller and press any of its buttons. Patch **pitch** to an oscillator’s V/Oct input, **strike** to an envelope and **lean** to a filter, and turn **weight** to taste.

Either stick pushes the body of light. It lags behind, swings past and settles: **lean** and **lift** say where it is.

Twelve buttons play notes from middle C up. The scale climbs the D-pad and then the face buttons, each taken round from the left: **left, bottom, right, top**. **L2, L1, R1, R2** play four notes from outside it.

Press **scale** on the panel, or click the **right stick**, to step through ${swayScales.map(({ name }) => `**${name}**`).join(', ')}. In **Minor** the D-pad and face buttons play C, D, E♭, F, G, A♭, B♭ and B.
`,
  creator: 'Organic Ambiance',
  description:
    'A game controller as an instrument: sticks push a body of light, buttons play notes.',
  label: 'sway',
  category: 'Modulation',
  tags: ['gamepad', 'controller', 'expression', 'keyboard', 'cv', 'gate'],
  hp: 12,
  color: 'coal',
  finish: 'gilt',
  controls: [
    ...printing,
    { id: 'screen', kind: 'display', x: 90, y: 47, size: 132, height: 17 },
    { id: 'weight', kind: 'knob', x: 54, y: 85, size: 34, min: 0, max: 1, default: 0.35 },
    { id: 'weight_name', kind: 'label', text: 'weight', x: 54, y: 111, size: 8 },
    { id: 'scale', kind: 'button', x: 126, y: 85, size: 22 },
    { id: 'scale_name', kind: 'label', text: 'scale', x: 126, y: 111, size: 8 },
    ...scales,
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
    { id: 'notes', type: 'keys' },
    { id: 'picker', type: 'chooser', params: { count: swayScales.length } },
    { id: 'tuning', type: 'firmware', code: swayNotesCode },
    // Taken from the strike, so that a new note strikes while another is held.
    { id: 'dip', type: 'gain', params: { gain: -1 } },
  ],
  wires: [
    // What arrives at an input together is added.
    ['pad.lx', 'body.in1'],
    ['pad.rx', 'body.in1'],
    ['pad.ly', 'body.in2'],
    ['pad.ry', 'body.in2'],
    ...buttons.map((name, index): [string, string] => [`pad.${name}`, `notes.k${index + 1}`]),
    ['weight', 'body.p1'],
    // The panel button, or a click of the right stick.
    ['scale', 'picker.a'],
    ['pad.r3', 'picker.a'],
    ...swayScales.map((_, index): [string, string] => [
      `picker.lamp${index + 1}`,
      `scale${index + 1}`,
    ]),
    ['notes.pitch', 'tuning.in1'],
    ['picker.out', 'tuning.in2'],
    ['pad.view', 'screen'],
    ...outputs.map(({ id, from }): [string, string] => [from, id]),
    ['notes.trigger', 'dip.in'],
    ['dip.out', 'strike'],
    ['body.out1', 'light.in1'],
    ['body.out2', 'light.in2'],
    ...sides.map(({ id, from }): [string, string] => [`light.${from}`, id]),
    ['still.out', 'deep'],
    ...keys.map(({ id, button }): [string, string] => [`pad.${button}`, id]),
  ],
});
