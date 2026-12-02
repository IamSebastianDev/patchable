import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';

/** What the button walks through, in the order of its lamps. */
const choices = ['mix', 'spread', 'fdbk', 'reverb'] as const;

/*
 * One knob for four settings, as Clouds has it: a chooser says which, and the
 * knob sets only that one, once it moves. The others hold. Until something is
 * changed, Mix stands where the knob does; from then on all of it is kept.
 */
const knobCode = `// @p1 Knob
// @in1 Which
// @out1 Mix
// @out2 Spread
// @out3 Feedback
// @out4 Reverb
const defaults = [0, 0.5, 0, 0.3];
const eased = [0, 0, 0, 0];
let was;

return () => {
  const first = was === undefined;
  if (first) defaults[0] = p[0];

  const selected = Math.round(inputs[0]);

  if (!first && p[0] !== was) {
    const values = (keep.values ?? defaults).slice();
    values[selected] = p[0];
    keep.values = values;
  }
  was = p[0];

  // Eased, so that a turn is not heard as steps.
  const values = keep.values ?? defaults;
  for (let i = 0; i < 4; i += 1) {
    eased[i] = first ? values[i] : eased[i] + (values[i] - eased[i]) * 0.002;
    out[i] = eased[i];
  }
};
`;

const parts: PartTexts = {
  position: ['Position', 'Where pieces are taken from: how far back in what is held.'],
  size: ['Size', 'How long each piece is, from a hundredth of a second to a second.'],
  tune: ['Pitch', 'Moves the pieces up or down, in semitones.'],
  gain: ['Input gain', 'How loud the input is taken, up to twice.'],
  density: ['Density', 'None in the middle. Right: pieces at random. Left: at even times.'],
  texture: ['Texture', 'The shape of each piece, from hard edged to smooth.'],
  blend: ['Blend', 'Sets whichever of mix, spread, feedback and reverb is lit.'],
  select: ['Select', 'Moves the Blend knob on to the next of its four settings.'],
  freeze: ['Freeze', 'Holds the input still, to play on from what is there.'],
  freeze_in: ['Freeze CV', 'Holds the input while it is up.'],
  trig: ['Trig', 'Starts one piece each time it goes on.'],
  voct: ['V/Oct', 'Moves the pieces an octave per unit.'],
  pos_cv: ['Position CV', 'Adds to Position.'],
  size_cv: ['Size CV', 'Adds to Size.'],
  dens_cv: ['Density CV', 'Adds to Density.'],
  tex_cv: ['Texture CV', 'Adds to Texture.'],
  blend_cv: ['Blend CV', 'Adds to the mix.'],
  in_l: ['In L', 'The left input, and the right one while that is not patched.'],
  in_r: ['In R', 'The right input.'],
  out_l: ['Out L', 'Left.'],
  out_r: ['Out R', 'Right.'],
};

/** The three that matter most, large and each in a colour. */
const large = [
  { id: 'position', text: 'position', x: 51, cap: 'signal', min: 0, max: 1, default: 0.2 },
  { id: 'size', text: 'size', x: 135, cap: 'teal', min: 0, max: 1, default: 0.5 },
  { id: 'tune', text: 'pitch', x: 219, cap: 'mustard', min: -24, max: 24, default: 0 },
] as const;

const small = [
  { id: 'gain', text: 'gain', x: 36, min: 0, max: 2, default: 1 },
  { id: 'density', text: 'density', x: 102, min: -1, max: 1, default: 0.5 },
  { id: 'texture', text: 'texture', x: 168, min: 0, max: 1, default: 0.75 },
  { id: 'blend', text: 'blend', x: 234, min: 0, max: 1, default: 0.6 },
] as const;

/** Six columns, which both rows of jacks keep to. */
const column = (index: number) => 25 + index * 44;

/** Two rows of six, the outputs last, on their plate. */
const jacks = [
  ['freeze_in', 'in', 'freeze'],
  ['trig', 'in', 'trig'],
  ['pos_cv', 'in', 'pos'],
  ['size_cv', 'in', 'size'],
  ['voct', 'in', 'v/oct'],
  ['blend_cv', 'in', 'blend'],
  ['in_l', 'in', 'in l'],
  ['in_r', 'in', 'in r'],
  ['dens_cv', 'in', 'dens'],
  ['tex_cv', 'in', 'tex'],
  ['out_l', 'out', 'out l'],
  ['out_r', 'out', 'out r'],
] as const;

/** How loud the input is: each lamp lights once the level passes its own mark. */
const levels = [
  { color: 'moss', threshold: 0.02 },
  { color: 'moss', threshold: 0.15 },
  { color: 'mustard', threshold: 0.4 },
  { color: 'signal', threshold: 0.75 },
] as const;

const label = (id: string, text: string, x: number, y: number, size = 9) =>
  ({ id, kind: 'label', text, x, y, size }) as const;

/**
 * Rain falling between and behind the knobs: where each streak starts and how long
 * it is, in loose columns. All of them lean the same way.
 */
const streaks = [
  [14, 100, 16],
  [30, 114, 12],
  [86, 96, 20],
  [100, 120, 14],
  [90, 148, 18],
  [182, 100, 14],
  [170, 118, 22],
  [186, 150, 16],
  [258, 98, 18],
  [264, 134, 20],
  [16, 150, 22],
  [102, 176, 12],
  [180, 180, 14],
  [256, 178, 12],
  [66, 190, 14],
  [136, 192, 10],
  [204, 188, 16],
  [70, 98, 10],
  [204, 96, 12],
  [134, 96, 8],
] as const;

/** The panel's printing: the rain and the plate behind the outputs. */
const printing: ModuleSpec['controls'] = [
  ...streaks.map(([x, y, length], index): ModuleSpec['controls'][number] => ({
    id: `rain${index}`,
    kind: 'line',
    dotted: true,
    x,
    y,
    d: `M 0 0 L ${-length * 0.35} ${length}`,
    width: index % 3 === 0 ? 1.5 : 1,
  })),
  {
    id: 'outputs',
    kind: 'decal',
    shape: 'square',
    x: 223,
    y: 332,
    size: 88,
    height: 52,
    rounding: 30,
    color: 'coal',
  },
  { ...label('maker', 'Nada Instruments', 135, 372, 9), style: 'deco' },
];

const sides = ['l', 'r'] as const;

/** A granular texture maker, after Clouds by Mutable Instruments, wired from parts. */
export const drizzle: ModuleSpec = withParts(parts)({
  id: 'Nada Instruments:Drizzle',
  name: 'Drizzle',
  manual: `## Getting started

Patch a sound to **In L** and connect the stereo outputs. Turn **Density** away from the centre to make grains, then explore **Position**, **Size**, **Pitch**, and **Texture**.

Press **Freeze** to hold the input. **Select** moves the Blend knob between mix, spread, feedback, and reverb; a trigger at **Trig** can start individual grains.`,
  creator: 'Nada Instruments',
  description: 'A granular texture maker for what is played into it, with freeze and reverb.',
  label: '',
  category: 'Effects',
  tags: ['granular', 'reverb', 'freeze'],
  hp: 18,
  color: 'chalk',
  finish: 'porcelain',
  controls: [
    ...printing,
    // Across the whole panel, half a space in from each side: beside another, one line.
    { id: 'rule', kind: 'line', dotted: true, x: 1.5, y: 20, d: 'M 0 0 L 267 0', width: 1.4 },
    { id: 'mark', kind: 'decal', shape: 'paisley', x: 76, y: 10, size: 12, turn: -12 },
    // The name stands as tall as the paisley, and what it is sits on the same line.
    { ...label('title', 'drizzle', 106, 10, 15), style: 'deco' },
    { ...label('kind', 'granular texture', 164, 12, 9), style: 'deco' },
    { id: 'freeze', kind: 'button', shape: 'square', mode: 'toggle', x: 34, y: 60 },
    label('freeze_name', 'freeze', 34, 83),
    ...levels.map((lamp, index): ModuleSpec['controls'][number] => ({
      id: `level${index}`,
      kind: 'led',
      behaviour: 'gate',
      x: 90 + index * 30,
      y: 40,
      size: 7,
      ...lamp,
    })),
    ...choices.flatMap((choice, index): ModuleSpec['controls'] => [
      {
        id: `${choice}_lamp`,
        kind: 'led',
        essential: true,
        x: 90 + index * 30,
        y: 58,
        size: 7,
        color: 'moss',
      },
      label(`${choice}_name`, choice, 90 + index * 30, 72, 8),
    ]),
    { id: 'select', kind: 'button', size: 24, x: 236, y: 60 },
    label('select_name', 'select', 236, 83),
    ...large.flatMap(({ text, ...knob }): ModuleSpec['controls'] => [
      { ...knob, kind: 'knob', y: 134, size: 42 },
      label(`${knob.id}_name`, text, knob.x, 168),
    ]),
    ...small.flatMap(({ text, ...knob }): ModuleSpec['controls'] => [
      { ...knob, kind: 'knob', y: 218, size: 28 },
      label(`${knob.id}_name`, text, knob.x, 243),
    ]),
    ...jacks.flatMap(([id, dir, text], index): ModuleSpec['controls'] => {
      const x = column(index % 6);
      const top = index < 6;
      const jack = { id, kind: 'jack' as const, dir, x, y: top ? 280 : 340 };
      const name = label(`${id}_name`, text, x, top ? 298 : 320, 8);

      return [
        // With nothing in the right input, it hears the left.
        id === 'in_r' ? { ...jack, normal: 'in_l' } : jack,
        dir === 'out' ? { ...name, color: 'chalk' } : name,
      ];
    }),
  ],
  // The input, through its gain, into a buffer; grains read from it as often as
  // the scatter says; a room for each side, blended in; and a blend from the dry
  // input. What comes out of the grains goes back into the buffer, as much as
  // Feedback lets, rounded off so it cannot grow.
  nodes: [
    { id: 'knob', type: 'firmware', code: knobCode, x: 144, y: 280 },
    { id: 'select_one', type: 'chooser', params: { count: 4 }, x: 144, y: 420 },
    { id: 'memory', type: 'buffer', x: 300, y: 20 },
    { id: 'timing', type: 'scatter', x: 300, y: 200 },
    { id: 'cloud', type: 'grains', params: { spread: 0 }, x: 456, y: 20 },
    ...sides.flatMap((side, index): ModuleSpec['nodes'] => [
      { id: `pre_${side}`, type: 'gain', params: { gain: 0 }, x: 144, y: 20 + index * 86 },
      {
        id: `room_${side}`,
        type: 'reverb',
        params: { decay: 3, mix: 0 },
        x: 612,
        y: 20 + index * 86,
      },
      { id: `blend_${side}`, type: 'crossfade', params: { mix: 0 }, x: 924, y: 20 + index * 102 },
      { id: `back_${side}`, type: 'gain', params: { gain: 0 }, x: 612, y: 240 + index * 86 },
      {
        id: `round_${side}`,
        type: 'shaper',
        params: { curve: 'soft' },
        x: 768,
        y: 240 + index * 86,
      },
    ]),
  ],
  wires: [
    ['blend', 'knob.p1'],
    ['select', 'select_one.a'],
    ['select_one.out', 'knob.in1'],
    ...choices.map((choice, index): ModuleSpec['wires'][number] => [
      `select_one.lamp${index + 1}`,
      `${choice}_lamp`,
    ]),

    ['pre_l.out', 'memory.left'],
    ['pre_r.out', 'memory.right'],
    ...levels.map((_, index): ModuleSpec['wires'][number] => ['pre_l.out', `level${index}`]),
    ['freeze', 'memory.freeze'],
    ['freeze_in', 'memory.freeze'],
    ['memory.sound', 'cloud.sound'],

    ['density', 'timing.density'],
    ['dens_cv', 'timing.densityCv'],
    ['size', 'timing.span'],
    ['size_cv', 'timing.spanCv'],
    ['timing.out', 'cloud.trigger'],
    ['trig', 'cloud.trigger'],

    ['position', 'cloud.position'],
    ['size', 'cloud.size'],
    ['tune', 'cloud.tune'],
    ['texture', 'cloud.texture'],
    ['knob.out2', 'cloud.spread'],
    ['voct', 'cloud.pitch'],
    ['pos_cv', 'cloud.positionCv'],
    ['size_cv', 'cloud.sizeCv'],
    ['tex_cv', 'cloud.textureCv'],

    ...sides.flatMap((side): ModuleSpec['wires'] => {
      const grain = side === 'l' ? 'cloud.left' : 'cloud.right';
      const input = side === 'l' ? 'memory.left' : 'memory.right';

      return [
        [`in_${side}`, `pre_${side}.in`],
        ['gain', `pre_${side}.gain`],
        [grain, `room_${side}.in`],
        ['knob.out4', `room_${side}.mix`],
        [`pre_${side}.out`, `blend_${side}.a`],
        [`room_${side}.out`, `blend_${side}.b`],
        ['knob.out1', `blend_${side}.mixCv`],
        ['blend_cv', `blend_${side}.mixCv`],
        [`blend_${side}.out`, `out_${side}`],
        [grain, `back_${side}.in`],
        ['knob.out3', `back_${side}.gain`],
        [`back_${side}.out`, `round_${side}.in`],
        [`round_${side}.out`, input],
      ];
    }),
  ],
});
