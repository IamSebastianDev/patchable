import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  position: ['Position', 'Where pieces are taken from. In live input, how far back.'],
  size: ['Size', 'How long each piece is, from a hundredth of a second to a second.'],
  tune: ['Pitch', 'Moves the pieces up or down, in semitones.'],
  density: ['Density', 'None in the middle. Right: pieces at random. Left: at even times.'],
  texture: ['Texture', 'The shape of each piece, from hard edged to smooth.'],
  blend: ['Blend', 'From the dry input to only the pieces.'],
  spread: ['Spread', 'How far across left and right the pieces are placed.'],
  feedback: ['Feedback', 'Takes what comes out back into the live input.'],
  reverb: ['Reverb', 'Adds a room around the pieces.'],
  freeze: ['Freeze', 'Holds the live input still, to play on from what is there.'],
  freeze_in: ['Freeze CV', 'Holds the input while it is up.'],
  trig: ['Trig', 'Starts one piece each time it goes on.'],
  voct: ['V/Oct', 'Moves the pieces an octave per unit.'],
  pos_cv: ['Position CV', 'Adds to Position.'],
  size_cv: ['Size CV', 'Adds to Size.'],
  dens_cv: ['Density CV', 'Adds to Density.'],
  tex_cv: ['Texture CV', 'Adds to Texture.'],
  blend_cv: ['Blend CV', 'Adds to Blend.'],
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

/** Six columns, which the small knobs and both rows of jacks keep to. */
const column = (index: number) => 25 + index * 44;

const small = [
  { id: 'density', text: 'density', min: -1, max: 1, default: 0.5 },
  { id: 'texture', text: 'texture', min: 0, max: 1, default: 0.75 },
  { id: 'blend', text: 'blend', min: 0, max: 1, default: 0.6 },
  { id: 'spread', text: 'spread', min: 0, max: 1, default: 0.5 },
  { id: 'feedback', text: 'fdbk', min: 0, max: 1, default: 0 },
  { id: 'reverb', text: 'reverb', min: 0, max: 1, default: 0.3 },
];

/** What moves a knob. The first three sit under the knob they move. */
const cvs = [
  ['dens_cv', 'dens'],
  ['tex_cv', 'tex'],
  ['blend_cv', 'blend'],
  ['pos_cv', 'pos'],
  ['size_cv', 'size'],
  ['voct', 'v/oct'],
] as const;

/** What comes in and goes out, the two outputs last, on their plate. */
const ends = [
  ['freeze_in', 'in', 'freeze'],
  ['trig', 'in', 'trig'],
  ['in_l', 'in', 'in l'],
  ['in_r', 'in', 'in r'],
  ['out_l', 'out', 'out l'],
  ['out_r', 'out', 'out r'],
] as const;

const label = (id: string, text: string, x: number, y: number, size = 9) =>
  ({ id, kind: 'label', text, x, y, size }) as const;

const line = (id: string, x: number, y: number, d: string, width: number) =>
  ({ id, kind: 'line', x, y, d, width }) as const;

/**
 * Rain behind the large knobs: where each streak starts, how long it is and how
 * heavy. All of them lean the same way.
 */
const streaks = [
  [18, 134, 30, 0.9],
  [36, 126, 18, 1.4],
  [88, 130, 44, 1.2],
  [104, 148, 22, 0.8],
  [98, 182, 20, 1.5],
  [172, 128, 28, 1.4],
  [188, 150, 40, 0.9],
  [176, 184, 18, 1.1],
  [256, 132, 34, 1.2],
  [264, 176, 24, 0.8],
  [14, 178, 24, 1.2],
  [90, 196, 10, 1],
] as const;

/** The panel's printing: the rain, threads from three knobs down, and the plate. */
const printing: ModuleSpec['controls'] = [
  ...streaks.map(([x, y, length, width], index) =>
    line(`rain${index}`, x, y, `M 0 0 L ${-length * 0.35} ${length}`, width),
  ),
  ...[0, 1, 2].map((index) => line(`thread${index}`, column(index), 250, 'M 0 0 L 0 16', 1.2)),
  // Behind the outputs.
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
  label('maker', 'MK Instruments', 135, 370, 7),
];

const sides = ['l', 'r'] as const;

/** A granular texture maker, after Clouds by Mutable Instruments, wired from parts. */
export const drizzle: ModuleSpec = withParts(parts)({
  name: 'Drizzle',
  description:
    'A granular texture maker for live input or a library sound, with freeze and reverb.',
  label: '',
  category: 'Effects',
  hp: 18,
  color: 'chalk',
  finish: 'porcelain',
  controls: [
    ...printing,
    { ...label('title', 'drizzle', 135, 15, 17), color: 'coal' },
    { id: 'wave', kind: 'display', x: 135, y: 51, size: 244, height: 40 },
    { id: 'screen', kind: 'display', x: 98, y: 100, size: 170, height: 38 },
    { id: 'freeze', kind: 'button', shape: 'square', mode: 'toggle', x: 215, y: 100 },
    { id: 'freeze_lamp', kind: 'led', x: 240, y: 86, size: 8, color: 'cobalt' },
    label('freeze_name', 'freeze', 248, 104, 8),
    ...large.flatMap(({ text, ...knob }): ModuleSpec['controls'] => [
      { ...knob, kind: 'knob', y: 158, size: 42 },
      label(`${knob.id}_name`, text, knob.x, 192),
    ]),
    ...small.flatMap(({ text, ...knob }, index): ModuleSpec['controls'] => [
      { ...knob, kind: 'knob', x: column(index), y: 220, size: 24 },
      label(`${knob.id}_name`, text, column(index), 242, 8),
    ]),
    ...cvs.flatMap(([id, text], index): ModuleSpec['controls'] => [
      { id, kind: 'jack', dir: 'in', x: column(index), y: 280 },
      label(`${id}_name`, text, column(index), 297, 8),
    ]),
    ...ends.flatMap(([id, dir, text], index): ModuleSpec['controls'] => {
      const x = column(index);
      const jack = { id, kind: 'jack' as const, dir, x, y: 340 };
      const name = label(`${id}_name`, text, x, 320, 8);

      return [
        // With nothing in the right input, it hears the left.
        id === 'in_r' ? { ...jack, normal: 'in_l' } : jack,
        dir === 'out' ? { ...name, color: 'chalk' } : name,
      ];
    }),
  ],
  // A buffer, grains read from it as often as the scatter says, a room for each
  // side, and a blend from the dry input. What comes out of the grains goes back
  // into the buffer, as much as Feedback lets, rounded off so it cannot grow.
  // Placed on the board from left to right as the sound goes, the way back below.
  nodes: [
    { id: 'memory', type: 'buffer', x: 300, y: 20 },
    { id: 'draw', type: 'waveform', x: 300, y: 130 },
    { id: 'timing', type: 'scatter', x: 300, y: 200 },
    { id: 'cloud', type: 'grains', x: 456, y: 20 },
    ...sides.flatMap((side, index): ModuleSpec['nodes'] => [
      { id: `room_${side}`, type: 'reverb', params: { decay: 3 }, x: 612, y: 20 + index * 86 },
      { id: `blend_${side}`, type: 'crossfade', x: 768, y: 20 + index * 102 },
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
    ['in_l', 'memory.left'],
    ['in_r', 'memory.right'],
    ['freeze', 'memory.freeze'],
    ['freeze_in', 'memory.freeze'],
    ['freeze', 'freeze_lamp'],
    ['memory.menu', 'screen'],
    ['memory.sound', 'cloud.sound'],
    ['memory.sound', 'draw.sound'],
    ['draw.view', 'wave'],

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
    ['spread', 'cloud.spread'],
    ['voct', 'cloud.pitch'],
    ['pos_cv', 'cloud.positionCv'],
    ['size_cv', 'cloud.sizeCv'],
    ['tex_cv', 'cloud.textureCv'],

    ...sides.flatMap((side): ModuleSpec['wires'] => {
      const grain = side === 'l' ? 'cloud.left' : 'cloud.right';
      const input = side === 'l' ? 'memory.left' : 'memory.right';

      return [
        [grain, `room_${side}.in`],
        ['reverb', `room_${side}.mix`],
        [`in_${side}`, `blend_${side}.a`],
        [`room_${side}.out`, `blend_${side}.b`],
        ['blend', `blend_${side}.mix`],
        ['blend_cv', `blend_${side}.mixCv`],
        [`blend_${side}.out`, `out_${side}`],
        [grain, `back_${side}.in`],
        ['feedback', `back_${side}.gain`],
        [`back_${side}.out`, `round_${side}.in`],
        [`round_${side}.out`, input],
      ];
    }),
  ],
});
