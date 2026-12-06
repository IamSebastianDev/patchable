import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { swayBodyCode } from './sway-body-code.js';
import { swayLightCode } from './sway-light-code.js';
import { swayNotesCode } from './sway-notes-code.js';
import { swayScales } from './sway-scales.js';
import { swaySpiral } from './sway-spiral.js';

/* The jacks in a row, and what each is fed by: three that are shaped, two that are played. */
const outputs = [
  { id: 'lean', from: 'body.out1', gate: false },
  { id: 'lift', from: 'body.out2', gate: false },
  { id: 'squeeze', from: 'pad.r2', gate: false },
  { id: 'pitch', from: 'tuning.out1', gate: false },
  { id: 'strike', from: 'notes.gate', gate: true },
];

/* The jacks stand evenly along the panel, the one that is played to first. */
const jackAt = (place: number) => 22 + place * 28;

/**
 * The buttons that play, in the order the scales list their notes: the D-pad and
 * then the face buttons, both taken round from the left.
 */
const buttons = ['left', 'down', 'right', 'up', 'x', 'a', 'b', 'y'];

/* A lamp and a name for each scale, in a row under the button that steps through them. */
const scales: Control[] = swayScales.flatMap(({ id }, index): Control[] => {
  const x = 25 + index * 26;

  return [
    { id: `scale${index + 1}`, kind: 'led', essential: true, x, y: 127, size: 6, color: 'bone' },
    { id: `scale${index + 1}_name`, kind: 'label', text: id, x, y: 141, size: 7 },
  ];
});

const { heart } = swaySpiral;

/** Where a sound is divided between the motors of the controller, in Hz. */
const SPLIT = 180;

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
  // The heart of the coil, which a squeeze warms.
  { id: 'heart', kind: 'led', ...heart, size: 13, color: 'mustard', behind: 'water' },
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
    `Steps through the scales the buttons play, as a click of the right stick does and one of the left undoes: ${swayScales.map(({ name }) => name).join(', ')}.`,
  ],
  lean: ['Lean', 'Where the body is from left to right, -1 to 1.'],
  squeeze: ['Squeeze', 'How far R2 is pulled, 0 to 1.'],
  lift: ['Lift', 'Where the body is from down to up, -1 to 1.'],
  pitch: [
    'Pitch',
    'The note of the last button pressed, 1 per octave. L1 and R1 move it an octave.',
  ],
  strike: ['Strike', 'Up while a button is held, and struck anew by each one pressed.'],
  sound: [
    'Sound',
    'Plays the motors of the controller: what is low in it is felt in the heavy one, and what is high in the light one.',
  ],
};

/** A game controller played as one body of light, pushed about by its sticks. */
export const sway: ModuleSpec = withParts(parts)({
  id: 'Organic Ambiance:Sway',
  name: 'Sway',
  manual: `## Getting started

Connect a game controller and press any of its buttons. Patch **pitch** to an oscillator’s V/Oct input, **strike** to an envelope and **lean** to a filter, and turn **weight** to taste.

Either stick pushes the body of light. It lags behind, swings past and settles: **lean** and **lift** say where it is.

Eight buttons play a scale from middle C up. It climbs the D-pad and then the face buttons, each taken round from the left: **left, bottom, right, top**.

- **L1** and **R1**, held, move the notes an octave down or up
- **L2** slows the body of light, and holds it still when pulled all the way
- **R2** is yours to patch, from **squeeze**, and is felt in the controller as it is pulled

Every button pressed is felt as a thump. Patch anything to **sound** to play the motors of the controller with it: the low of it in the heavy motor, the high of it in the light one.

Press **scale** on the panel, or click the **right stick**, to step on, and click the **left stick** to step back through ${swayScales.map(({ name }) => `**${name}**`).join(', ')}.
`,
  creator: 'Organic Ambiance',
  description:
    'A game controller as an instrument: sticks push a body of light, buttons play a scale.',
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
    { id: 'sound', kind: 'jack', dir: 'in', x: jackAt(0), y: 326 },
    { id: 'sound_name', kind: 'label', text: 'sound', x: jackAt(0), y: 349, size: 7.5 },
    ...outputs.flatMap(({ id, gate }, index): Control[] => {
      const x = jackAt(index + 1);

      return [
        { id, kind: 'jack', dir: 'out', x, y: 326, gate },
        { id: `${id}_name`, kind: 'label', text: id, x, y: 349, size: 7.5 },
      ];
    }),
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
    // Each press is felt as a thump, which dies away at once.
    {
      id: 'thump',
      type: 'envelope',
      params: { attack: 0.004, decay: 0.12, sustain: 0, release: 0.05 },
    },
    // The squeeze is felt, but gently: the light motor only whirrs.
    { id: 'whirr', type: 'gain', params: { gain: 0.6 } },
    // A motor has no pitch, only weight, so a sound is divided between the two of them.
    { id: 'bass', type: 'biquadFilter', params: { type: 'lowpass', frequency: SPLIT, Q: 0.7 } },
    { id: 'treble', type: 'biquadFilter', params: { type: 'highpass', frequency: SPLIT, Q: 0.7 } },
  ],
  wires: [
    // What arrives at an input together is added.
    ['pad.lx', 'body.in1'],
    ['pad.rx', 'body.in1'],
    ['pad.ly', 'body.in2'],
    ['pad.ry', 'body.in2'],
    ...buttons.map((name, index): [string, string] => [`pad.${name}`, `notes.k${index + 1}`]),
    ['pad.l2', 'body.in3'],
    ['weight', 'body.p1'],
    // The panel button, or a click of the right stick; the left one goes back.
    ['scale', 'picker.a'],
    ['pad.r3', 'picker.a'],
    ['pad.l3', 'picker.back'],
    ...swayScales.map((_, index): [string, string] => [
      `picker.lamp${index + 1}`,
      `scale${index + 1}`,
    ]),
    ['notes.pitch', 'tuning.in1'],
    ['picker.out', 'tuning.in2'],
    ['notes.gate', 'tuning.in3'],
    ['pad.l1', 'tuning.in4'],
    ['pad.r1', 'tuning.in5'],
    ['pad.view', 'screen'],
    ...outputs.map(({ id, from }): [string, string] => [from, id]),
    ['notes.trigger', 'dip.in'],
    ['dip.out', 'strike'],
    ['body.out1', 'light.in1'],
    ['body.out2', 'light.in2'],
    ...sides.map(({ id, from }): [string, string] => [`light.${from}`, id]),
    ['still.out', 'deep'],
    ...keys.map(({ id, button }): [string, string] => [`pad.${button}`, id]),
    ['pad.r2', 'heart'],
    // What is felt: the strike and what is low in the sound in the heavy motor, the
    // squeeze and what is high in it in the light one.
    ['notes.trigger', 'thump.gate'],
    ['thump.out', 'pad.strong'],
    ['pad.r2', 'whirr.in'],
    ['whirr.out', 'pad.weak'],
    ['sound', 'bass.in'],
    ['sound', 'treble.in'],
    ['bass.out', 'pad.strong'],
    ['treble.out', 'pad.weak'],
  ],
});
