import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';

const parts: PartTexts = {
  voices_button: ['Voices', 'Steps through one, two and four notes ringing at once.'],
  model_button: ['Model', 'Steps through a bar or bell, strings together, and one string.'],
  tune: ['Pitch', 'The note, in semitones from C3.'],
  structure: ['Structure', 'From harmonic to bell like, the chord of the strings, or stiffness.'],
  brightness: ['Brightness', 'How much of the top there is.'],
  damping: ['Damping', 'How long it rings: longer as it goes up.'],
  position: ['Position', 'Where it is struck, which hollows out some of its harmonics.'],
  brightness_amount: ['Brightness amount', 'How far, and which way, its CV moves Brightness.'],
  pitch_amount: ['FM amount', 'How far, and which way, FM moves the pitch.'],
  damping_amount: ['Damping amount', 'How far, and which way, its CV moves Damping.'],
  structure_amount: ['Structure amount', 'How far, and which way, its CV moves Structure.'],
  position_amount: ['Position amount', 'How far, and which way, its CV moves Position.'],
  brightness_cv: ['Brightness CV', 'Added to Brightness, as much as its amount says.'],
  fm_cv: ['FM', 'Moves the pitch as much as the FM amount says.'],
  damping_cv: ['Damping CV', 'Added to Damping, as much as its amount says.'],
  structure_cv: ['Structure CV', 'Added to Structure, as much as its amount says.'],
  position_cv: ['Position CV', 'Added to Position, as much as its amount says.'],
  strum: ['Strum', 'Plucks the next voice each time it goes on.'],
  voct: ['V/Oct', 'The pitch, 1 per octave. A jump of it plucks as well.'],
  in: ['In', 'Sound that sets it ringing.'],
  odd: ['Odd', 'One take on the sound.'],
  even: ['Even', 'The other.'],
};

const label = (id: string, text: string, x: number, y: number, size = 9) =>
  ({ id, kind: 'label', text, x, y, size }) as const;

/** A tube of a wind chime: where it hangs from and how long it is. */
const tubes = [
  [12, 84, 60],
  [20, 90, 44],
  [88, 84, 70],
  [97, 88, 52],
  [105, 82, 86],
  [113, 88, 58],
  [122, 84, 74],
  [190, 90, 48],
  [198, 84, 64],
  [82, 150, 24],
  [128, 150, 24],
] as const;

const knobs = [
  {
    id: 'tune',
    text: 'pitch',
    x: 54,
    y: 122,
    size: 42,
    cap: 'signal',
    min: -36,
    max: 36,
    default: 0,
  },
  {
    id: 'structure',
    text: 'structure',
    x: 156,
    y: 122,
    size: 42,
    cap: 'teal',
    min: 0,
    max: 1,
    default: 0.25,
  },
  {
    id: 'brightness',
    text: 'brightness',
    x: 40,
    y: 188,
    size: 30,
    cap: 'mustard',
    min: 0,
    max: 1,
    default: 0.5,
  },
  {
    id: 'damping',
    text: 'damping',
    x: 105,
    y: 188,
    size: 30,
    cap: 'mustard',
    min: 0,
    max: 1,
    default: 0.6,
  },
  {
    id: 'position',
    text: 'position',
    x: 170,
    y: 188,
    size: 30,
    cap: 'mustard',
    min: 0,
    max: 1,
    default: 0.3,
  },
] as const;

/** Five columns: an amount, and under it the jack it is the amount of. */
const column = (index: number) => 25 + index * 40;

const moved = [
  ['brightness', 'bright'],
  ['pitch', 'fm'],
  ['damping', 'damp'],
  ['structure', 'struct'],
  ['position', 'pos'],
] as const;

const cvOf = (name: string) => (name === 'pitch' ? 'fm_cv' : `${name}_cv`);

const ends = [
  ['strum', 'in', 'strum'],
  ['voct', 'in', 'v/oct'],
  ['in', 'in', 'in'],
  ['odd', 'out', 'odd'],
  ['even', 'out', 'even'],
] as const;

/** The two choosers: their button, and a lamp and a name for each of three. */
const choosers = [
  { id: 'voices', names: ['1', '2', '4'], button: 24, lamp: 52, name: 68 },
  { id: 'model', names: ['bar', 'chord', 'string'], button: 186, lamp: 124, name: 147 },
] as const;

/** A resonator, after Rings by Mutable Instruments: pluck it, or feed it sound. */
export const chimes: ModuleSpec = withParts(parts)({
  id: 'Nada Instruments:Chimes',
  name: 'Chimes',
  manual: `## Getting started

Patch **Odd** and/or **Even** to an output, then send a pulse to **Strum** or sound to **In**. Choose a resonator with **Model**.

Set **Pitch**, **Structure**, **Brightness**, **Damping**, and **Position** to shape the ringing. **Voices** chooses how many notes can ring at once.`,
  creator: 'Nada Instruments',
  description: 'A resonator: a bar, a bell or strings that ring when plucked or fed with sound.',
  label: '',
  category: 'Sources',
  tags: ['resonator', 'physical modelling', 'pluck'],
  hp: 14,
  color: 'chalk',
  finish: 'porcelain',
  controls: [
    ...tubes.map(([x, y, length], index): ModuleSpec['controls'][number] => ({
      id: `tube${index}`,
      kind: 'line',
      dotted: true,
      x,
      y,
      d: `M 0 0 L 0 ${length}`,
      width: index % 2 === 0 ? 1.5 : 1,
    })),
    {
      id: 'outputs',
      kind: 'decal',
      shape: 'square',
      x: 165,
      y: 332,
      size: 78,
      height: 52,
      rounding: 30,
      color: 'coal',
    },
    // Across the whole panel, half a space in from each side: beside another, one line.
    { id: 'rule', kind: 'line', dotted: true, x: 1.5, y: 20, d: 'M 0 0 L 207 0', width: 1.4 },
    { id: 'mark', kind: 'decal', shape: 'paisley', x: 59, y: 10, size: 12, turn: -12 },
    // The name stands as tall as the paisley, and what it is sits on the same line.
    { ...label('title', 'chimes', 90, 10, 15), style: 'deco' },
    { ...label('kind', 'resonator', 136, 12, 9), style: 'deco' },
    { ...label('maker', 'Nada Instruments', 105, 372, 9), style: 'deco' },
    ...choosers.flatMap(({ id, names, button, lamp, name }): ModuleSpec['controls'] => [
      { id: `${id}_button`, kind: 'button', size: 24, x: button, y: 52 },
      label(`${id}_title`, id, button, 76, 8),
      ...names.flatMap((text, index): ModuleSpec['controls'] => [
        {
          id: `${id}_lamp${index + 1}`,
          kind: 'led',
          essential: true,
          x: lamp,
          y: 40 + index * 12,
          size: 7,
          color: 'moss',
        },
        label(`${id}_name${index + 1}`, text, name, 41 + index * 12, 8),
      ]),
    ]),
    ...knobs.flatMap(({ text, ...knob }): ModuleSpec['controls'] => [
      { ...knob, kind: 'knob' },
      label(`${knob.id}_name`, text, knob.x, knob.y + knob.size / 2 + 13),
    ]),
    ...moved.flatMap(([name, text], index): ModuleSpec['controls'] => [
      {
        id: `${name}_amount`,
        kind: 'knob',
        x: column(index),
        y: 246,
        size: 18,
        min: -1,
        max: 1,
        default: 0,
      },
      { id: cvOf(name), kind: 'jack', dir: 'in', x: column(index), y: 280 },
      label(`${name}_cv_name`, text, column(index), 298, 8),
    ]),
    ...ends.flatMap(([id, dir, text], index): ModuleSpec['controls'] => {
      const printed = label(`${id}_name`, text, column(index), 320, 8);

      return [
        { id, kind: 'jack', dir, x: column(index), y: 340 },
        dir === 'out' ? { ...printed, color: 'chalk' } : printed,
      ];
    }),
  ],
  // A chooser for each button; each CV goes through a gain, whose amount its knob
  // is, into the input it moves.
  nodes: [
    { id: 'voices_pick', type: 'chooser', params: { count: 3 }, x: 240, y: 20 },
    { id: 'model_pick', type: 'chooser', params: { count: 3 }, x: 240, y: 160 },
    ...moved.map(([name], index): ModuleSpec['nodes'][number] => ({
      id: `${name}_in`,
      type: 'gain',
      params: { gain: 0 },
      x: 396,
      y: 20 + index * 80,
    })),
    { id: 'body', type: 'resonator', x: 552, y: 20 },
  ],
  wires: [
    ...choosers.flatMap(({ id }): ModuleSpec['wires'] => [
      [`${id}_button`, `${id}_pick.a`],
      [`${id}_pick.out`, `body.${id}`],
      [`${id}_pick.lamp1`, `${id}_lamp1`],
      [`${id}_pick.lamp2`, `${id}_lamp2`],
      [`${id}_pick.lamp3`, `${id}_lamp3`],
    ]),
    ...knobs.map(({ id }): ModuleSpec['wires'][number] => [id, `body.${id}`]),
    ...moved.flatMap(([name]): ModuleSpec['wires'] => [
      [cvOf(name), `${name}_in.in`],
      [`${name}_amount`, `${name}_in.gain`],
      [`${name}_in.out`, `body.${name}`],
    ]),
    ['strum', 'body.strum'],
    ['voct', 'body.pitch'],
    ['in', 'body.in'],
    ['body.odd', 'odd'],
    ['body.even', 'even'],
  ],
});
