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
  { id: 'position', text: 'Position', x: 51, cap: 'signal', min: 0, max: 1, default: 0.2 },
  { id: 'size', text: 'Size', x: 135, cap: 'teal', min: 0, max: 1, default: 0.5 },
  { id: 'tune', text: 'Pitch', x: 219, cap: 'chalk', min: -24, max: 24, default: 0 },
] as const;

const small = [
  { id: 'density', text: 'Density', x: 25, min: -1, max: 1, default: 0.5 },
  { id: 'texture', text: 'Texture', x: 69, min: 0, max: 1, default: 0.75 },
  { id: 'blend', text: 'Blend', x: 113, min: 0, max: 1, default: 0.6 },
  { id: 'spread', text: 'Spread', x: 157, min: 0, max: 1, default: 0.5 },
  { id: 'feedback', text: 'Fdbk', x: 201, min: 0, max: 1, default: 0 },
  { id: 'reverb', text: 'Reverb', x: 245, min: 0, max: 1, default: 0.3 },
];

/** Two rows of six. */
const jacks = [
  ['freeze_in', 'in', 'Freeze'],
  ['trig', 'in', 'Trig'],
  ['pos_cv', 'in', 'Pos'],
  ['size_cv', 'in', 'Size'],
  ['voct', 'in', 'V/Oct'],
  ['blend_cv', 'in', 'Blend'],
  ['in_l', 'in', 'In L'],
  ['in_r', 'in', 'In R'],
  ['dens_cv', 'in', 'Dens'],
  ['tex_cv', 'in', 'Tex'],
  ['out_l', 'out', 'Out L'],
  ['out_r', 'out', 'Out R'],
] as const;

/** A granular texture maker, after Clouds by Mutable Instruments. */
export const mkClouds: ModuleSpec = withParts(parts)({
  name: 'MK CLOUDS',
  description: 'Granular clouds of live input or a library sound, with freeze and reverb.',
  label: 'MK CLOUDS',
  category: 'Effects',
  hp: 18,
  color: 'chalk',
  finish: 'machined',
  controls: [
    { id: 'wave', kind: 'display', x: 135, y: 55, size: 244, height: 44 },
    { id: 'screen', kind: 'display', x: 98, y: 104, size: 170, height: 38 },
    { id: 'freeze', kind: 'button', shape: 'square', mode: 'toggle', x: 215, y: 104 },
    { id: 'freeze_lamp', kind: 'led', x: 240, y: 90, size: 8, color: 'cobalt' },
    { id: 'freeze_name', kind: 'label', text: 'Freeze', x: 215, y: 126, size: 8 },
    ...large.flatMap(({ text, ...knob }): ModuleSpec['controls'] => [
      { ...knob, kind: 'knob', y: 162, size: 44 },
      { id: `${knob.id}_name`, kind: 'label', text, x: knob.x, y: 195 },
    ]),
    ...small.flatMap(({ text, ...knob }): ModuleSpec['controls'] => [
      { ...knob, kind: 'knob', y: 230, size: 26, cap: 'graphite' },
      { id: `${knob.id}_name`, kind: 'label', text, x: knob.x, y: 253, size: 7 },
    ]),
    ...jacks.flatMap(([id, dir, text], index): ModuleSpec['controls'] => {
      const x = 25 + (index % 6) * 44;
      const y = index < 6 ? 292 : 336;
      const jack = { id, kind: 'jack' as const, dir, x, y };

      return [
        // With nothing in the right input, it hears the left.
        id === 'in_r' ? { ...jack, normal: 'in_l' } : jack,
        { id: `${id}_name`, kind: 'label', text, x, y: y + 21, size: 7, plate: dir === 'out' },
      ];
    }),
  ],
  nodes: [{ id: 'cloud', type: 'granular' }],
  wires: [
    ...[...large, ...small].map(({ id }): [string, string] => [id, `cloud.${id}`]),
    ['freeze', 'cloud.freeze'],
    ['freeze_in', 'cloud.freeze'],
    ['freeze', 'freeze_lamp'],
    ['trig', 'cloud.trigger'],
    ['voct', 'cloud.pitch'],
    ['pos_cv', 'cloud.positionCv'],
    ['size_cv', 'cloud.sizeCv'],
    ['dens_cv', 'cloud.densityCv'],
    ['tex_cv', 'cloud.textureCv'],
    ['blend_cv', 'cloud.blendCv'],
    ['in_l', 'cloud.left'],
    ['in_r', 'cloud.right'],
    ['cloud.view', 'wave'],
    ['cloud.menu', 'screen'],
    ['cloud.outLeft', 'out_l'],
    ['cloud.outRight', 'out_r'],
  ],
});
