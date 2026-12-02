import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { seedCode } from './seed-code.js';
import { modulationCode } from './modulation-code.js';
import { textureCode } from './texture-code.js';
import { mixCode } from './mix-code.js';
import { panCode } from './pan-code.js';

const parts: PartTexts = {
  time: [
    'Time',
    'Where each grain begins, from the newest recording to the oldest. In delay mode, selects a multiple or a frozen slice.',
  ],
  density: [
    'Density',
    'Silent at noon; left gives regular grains, right gives random grains, up to C3. With a clock, left divides and right sets probability.',
  ],
  pitch: ['Pitch', 'Transposes each new grain by up to two octaves either way.'],
  size: [
    'Size',
    '30 ms near eleven o’clock; left plays backwards up to 4 s, right plays forwards up to 4 s. Fully right becomes a delay.',
  ],
  shape: [
    'Shape',
    'Morphs from rectangular to decaying, bell shaped, and swelling envelopes. Sampled when a grain starts.',
  ],
  freeze: [
    'Freeze',
    'Holds the recording while grains keep exploring it. With no audio connected, holds the grain envelopes.',
  ],
  seed: [
    'Seed',
    'Press for gated grains or tap delay tempo. Hold for four seconds, or press Freeze while holding Seed, to latch continuous or externally clocked grains.',
  ],
  quality: [
    'Quality',
    'Cycles bright digital, cold digital, sunny tape, and scorched cassette. The recording format changes after Freeze is released.',
  ],
  assign: [
    'Assign CV',
    'Cycles the assignable CV between feedback, dry/wet, reverb, and all three together.',
  ],
  feedback: [
    'Feedback',
    'Sends grains back into the recording with limiting. With no input, selects one of eight synthesized waveform banks.',
  ],
  mix: ['Dry/wet', 'Blends the input with its grains, before reverb.'],
  reverb: ['Reverb', 'Adds a stereo space after the dry/wet blend.'],
  in_l: [
    'In L',
    'Records the left channel; with only one input patched, records it in mono with twice the buffer duration.',
  ],
  in_r: ['In R', 'Records the right channel. Either input alone is heard on both sides.'],
  freeze_in: ['Freeze CV', 'A high gate holds the recording. Adds to the Freeze button.'],
  seed_in: [
    'Seed CV',
    'Clock, trigger, or gate: clocks latched grains or sustains gated bursts. Also sets delay tempo.',
  ],
  density_cv: ['Density CV', 'Moves the internal grain rate by one octave per unit.'],
  assign_cv: ['Assignable CV', 'Adds to the destination selected with Assign CV.'],
  out_l: ['Out L', 'Left audio, after the blend and reverb.'],
  out_r: ['Out R', 'Right audio, after the blend and reverb.'],
};

const parameters = ['time', 'size', 'shape', 'pitch'] as const;
const amounts: PartTexts = Object.fromEntries(
  parameters.flatMap((id) => [
    [
      `${id}_amount`,
      [
        `${id[0]!.toUpperCase()}${id.slice(1)} attenurandomizer`,
        'Unpatched: left gives peaky random spread, right gives uniform spread. Patched: right scales CV; left randomizes by the CV amount. Noon gives no modulation.',
      ],
    ],
    [
      `${id}_cv`,
      [
        `${id[0]!.toUpperCase()}${id.slice(1)} CV`,
        id === 'pitch'
          ? 'One octave per unit with its attenurandomizer fully right. Sampled for each grain.'
          : 'Modulates the corresponding grain parameter through its attenurandomizer, sampled for each grain.',
      ],
    ],
  ]),
);

const label = (id: string, text: string, x: number, y: number, size = 9) =>
  ({ id, kind: 'label', text, x, y, size }) as const;

/** The five large dials keep the silhouette and hand positions of Beads. */
const knobs = [
  { id: 'density', x: 105, y: 73, size: 56, min: -1, max: 1, default: -0.65 },
  { id: 'time', x: 35, y: 115, size: 54, min: 0, max: 1, default: 0.05 },
  { id: 'pitch', x: 175, y: 115, size: 54, min: -24, max: 24, default: 0 },
  { id: 'size', x: 72, y: 181, size: 46, min: 0, max: 1, default: 0.64 },
  { id: 'shape', x: 138, y: 181, size: 46, min: 0, max: 1, default: 0.67 },
] as const;

/** The small mix controls sit in coloured wells; their lamps have their own row. */
const mixing = [
  {
    id: 'feedback',
    x: 20,
    y: 181,
    color: 'teal',
    default: 0,
    symbol: 'M 3 -3 A 4 4 0 1 0 4 2 M 3 -3 L 3 0 L 0 -2',
  },
  {
    id: 'mix',
    x: 190,
    y: 181,
    color: 'mustard',
    default: 0.65,
    symbol: 'M -4 3 A 5 5 0 0 1 4 3 M -4 3 L 4 3 M 0 3 L 2 -1',
  },
  {
    id: 'reverb',
    x: 190,
    y: 230,
    color: 'rose',
    default: 0.2,
    symbol: 'M 0 -5 L 4 -2 L 4 2 L 0 5 L -4 2 L -4 -2 Z M -4 -2 L 0 0 L 4 -2 M 0 0 L 0 5',
  },
] as const;

const jacks = [
  ['assign_cv', 'in', ''],
  ['time_cv', 'in', ''],
  ['size_cv', 'in', ''],
  ['shape_cv', 'in', ''],
  ['pitch_cv', 'in', ''],
  ['density_cv', 'in', 'density'],
  ['in_l', 'in', 'in l'],
  ['in_r', 'in', 'in r'],
  ['freeze_in', 'in', 'freeze'],
  ['seed_in', 'in', 'seed'],
  ['out_l', 'out', 'out l'],
  ['out_r', 'out', 'out r'],
] as const;

/** A Beads-inspired texture instrument, composed entirely from editable Workshop parts. */
export const dewdrops: ModuleSpec = withParts({ ...parts, ...amounts })({
  id: 'Nada Instruments:Dewdrops',
  name: 'Dewdrops',
  creator: 'Nada Instruments',
  description:
    'A stereo texture synthesizer with reversible grains, attenurandomizers, freeze, clocked delay, and reverb. Inspired by Beads.',
  manual: `## First patch

1. Patch a sound into **In L** and connect **Out L** and **Out R** to your output.
2. Turn **Dry/wet** towards wet, then turn **Density** left of noon for a regular stream of grains.
3. Move **Time** through the recording and try **Size**, **Shape**, and **Pitch** to reshape it.

## Hold a moment

Press **Freeze** to hold the recording while the grains continue to explore it. Release it to record again. A gate at **Freeze CV** can hold it too.

## Add movement

The four small knobs beneath Time, Size, Shape, and Pitch are attenurandomizers. With nothing patched into their CV inputs, turn them away from noon to vary each new grain. Patch a signal into an input to use it as modulation instead.

**Try a delay:** turn Size fully clockwise. Tap **Seed** to set its tempo and add Feedback for repeats.`,
  label: '',
  category: 'Effects',
  tags: ['granular', 'freeze', 'delay', 'reverb', 'random'],
  hp: 14,
  color: 'chalk',
  finish: 'porcelain',
  controls: [
    { id: 'rule', kind: 'line', dotted: true, x: 1.5, y: 20, d: 'M 0 0 L 207 0', width: 1.4 },
    { id: 'mark', kind: 'decal', shape: 'paisley', x: 30, y: 10, size: 12, turn: -12 },
    { ...label('title', 'dewdrops', 73, 10, 15), style: 'deco' },
    { ...label('kind', 'texture synthesizer', 155, 12, 8), style: 'deco' },
    { ...label('maker', 'Nada Instruments', 105, 372, 9), style: 'deco' },
    {
      id: 'outputs',
      kind: 'decal',
      shape: 'square',
      x: 173,
      y: 334,
      size: 72,
      height: 52,
      rounding: 8,
      color: 'coal',
    },
    ...knobs.flatMap((knob): ModuleSpec['controls'] => [
      { ...knob, kind: 'knob', cap: 'chalk' },
      label(`${knob.id}_name`, knob.id, knob.x, knob.y + knob.size / 2 + 11),
    ]),
    ...parameters.flatMap((id, index): ModuleSpec['controls'] => [
      {
        id: `${id}_amount`,
        kind: 'knob',
        x: 54 + index * 34,
        y: 242,
        size: 20,
        min: -1,
        max: 1,
        default: 0,
      },
      {
        id: `${id}_connection`,
        kind: 'line',
        dotted: true,
        x: 54 + index * 34,
        y: 255,
        d: 'M 0 0 L 0 22',
        width: 1,
      },
    ]),
    {
      id: 'time_route',
      kind: 'line',
      dotted: true,
      x: 35,
      y: 159,
      d: 'M 0 0 C 0 35 19 41 19 69',
      width: 1,
    },
    {
      id: 'size_route',
      kind: 'line',
      dotted: true,
      x: 72,
      y: 219,
      d: 'M 0 0 Q 16 0 16 9',
      width: 1,
    },
    {
      id: 'shape_route',
      kind: 'line',
      dotted: true,
      x: 138,
      y: 219,
      d: 'M 0 0 Q -16 0 -16 9',
      width: 1,
    },
    {
      id: 'pitch_route',
      kind: 'line',
      dotted: true,
      x: 175,
      y: 159,
      d: 'M 0 0 C 0 35 -19 41 -19 69',
      width: 1,
    },
    ...[72, 138].map((x, index): ModuleSpec['controls'][number] => ({
      id: `range${index}`,
      kind: 'line',
      dotted: true,
      x,
      y: 181,
      d: 'M -21 21 A 30 30 0 1 1 21 21',
      width: 1,
    })),
    label('infinite', '∞', 101, 204, 9),
    {
      id: 'freeze',
      kind: 'button',
      mode: 'toggle',
      cap: 'chalk',
      lamp: 'frozen',
      x: 25,
      y: 53,
      size: 24,
    },
    { id: 'frozen', kind: 'led', color: 'moss', essential: true, x: 25, y: 53 },
    label('freeze_name', 'freeze', 25, 75, 8),
    { id: 'seed', kind: 'button', cap: 'chalk', lamp: 'latched', x: 185, y: 53, size: 24 },
    { id: 'latched', kind: 'led', color: 'moss', essential: true, x: 185, y: 53 },
    label('seed_name', 'seed', 185, 75, 8),
    { id: 'quality', kind: 'button', x: 105, y: 134, size: 14 },
    // One colour-changing indicator, beside a printed legend of the four qualities.
    {
      id: 'quality_indicator_rim',
      kind: 'decal',
      shape: 'circle',
      x: 85,
      y: 134,
      size: 12,
      color: 'coal',
    },
    {
      id: 'quality_indicator',
      kind: 'decal',
      shape: 'circle',
      x: 85,
      y: 134,
      size: 8,
      color: 'chalk',
    },
    ...(['chalk', 'teal', 'mustard', 'rose'] as const).flatMap(
      (color, index): ModuleSpec['controls'] => {
        const size = 10 + index * 6;
        const x = 119 + size / 2;
        const y = 126 + index * 5;
        const strip = `quality${index}_strip`;
        return [
          {
            id: `${strip}_edge`,
            kind: 'decal',
            shape: 'square',
            x,
            y,
            size: size + 1,
            height: 4,
            rounding: 100,
            color: 'coal',
          },
          {
            id: strip,
            kind: 'decal',
            shape: 'square',
            x,
            y,
            size,
            height: 3,
            rounding: 100,
            color,
          },
          {
            id: `quality${index}`,
            kind: 'led',
            essential: true,
            behind: 'quality_indicator',
            x: 85,
            y: 134,
            size: 10,
            color,
          },
        ];
      },
    ),
    ...mixing.flatMap(
      ({ id, x, y, color, default: initial, symbol }, index): ModuleSpec['controls'] => [
        {
          id: `${id}_well`,
          kind: 'decal',
          shape: 'square',
          x,
          y: y + 14,
          size: 20,
          height: 42,
          rounding: 100,
          color,
        },
        { id, kind: 'knob', x, y, size: 20, min: 0, max: 1, default: initial },
        { id: `${id}_symbol`, kind: 'line', x, y: y + 16, d: symbol, width: 1.2, color: 'chalk' },
        {
          id: `assign${index}`,
          kind: 'led',
          essential: true,
          x,
          y: y + 28,
          size: 10,
          color: 'chalk',
        },
      ],
    ),
    { id: 'assign', kind: 'button', x: 20, y: 230, size: 16 },
    label('assign_name', 'cv', 20, 248, 7),
    ...mixing.map(({ color, symbol }, index): ModuleSpec['controls'][number] => ({
      id: `destination${index}`,
      kind: 'line',
      x: 10 + index * 10,
      y: 268,
      d: symbol,
      width: 1,
      color,
    })),
    ...jacks.flatMap(([id, dir, text], index): ModuleSpec['controls'] => {
      const x = 20 + (index % 6) * 34;
      const y = index < 6 ? 292 : 340;
      const jack = { id, kind: 'jack' as const, dir, x, y };
      if (!text) return [jack];

      const caption = label(`${id}_name`, text, x, y - (index < 6 ? 17 : 21), 8);
      return [jack, dir === 'out' ? { ...caption, color: 'chalk' } : caption];
    }),
  ],
  nodes: [
    { id: 'timing', type: 'firmware', code: seedCode, params: { p2: 1 }, x: 20, y: 20 },
    { id: 'modulation', type: 'firmware', code: modulationCode, x: 200, y: 20 },
    { id: 'texture', type: 'firmware', code: textureCode, x: 380, y: 20 },
    { id: 'quality_choice', type: 'chooser', params: { count: 4 }, x: 20, y: 220 },
    { id: 'assign_choice', type: 'chooser', params: { count: 4 }, x: 20, y: 420 },
    { id: 'mixing', type: 'firmware', code: mixCode, x: 200, y: 300 },
    { id: 'placement', type: 'firmware', code: panCode, x: 380, y: 300 },
    { id: 'blend_l', type: 'crossfade', params: { mix: 0 }, x: 560, y: 20 },
    { id: 'blend_r', type: 'crossfade', params: { mix: 0 }, x: 560, y: 180 },
    { id: 'room', type: 'diffuseReverb', params: { decay: 3, size: 0.7 }, x: 740, y: 20 },
    { id: 'space_l', type: 'crossfade', params: { mix: 0 }, x: 920, y: 20 },
    { id: 'space_r', type: 'crossfade', params: { mix: 0 }, x: 920, y: 180 },
  ],
  wires: [
    ['seed_in', 'timing.in1'],
    ['density_cv', 'timing.in2'],
    ['seed', 'timing.in3'],
    ['density', 'timing.p1'],
    ['freeze', 'timing.in4'],
    ['timing.out4', 'latched'],
    ['freeze', 'frozen'],
    ['freeze_in', 'frozen'],
    ['timing.out1', 'modulation.in1'],
    ['timing.out1', 'texture.in3'],
    ['timing.out2', 'texture.p3'],
    ...parameters.flatMap((id, index): ModuleSpec['wires'] => [
      [id, `modulation.p${index + 1}`],
      [`${id}_amount`, `modulation.p${index + 5}`],
      [`${id}_cv`, `modulation.in${index + 2}`],
    ]),
    ['modulation.out1', 'texture.in5'],
    ['modulation.out2', 'texture.in6'],
    ['modulation.out3', 'texture.in8'],
    ['modulation.out4', 'texture.in7'],
    ...parameters.flatMap((id, index): ModuleSpec['wires'] => [
      [`${id}_amount`, `placement.p${index + 1}`],
      [`${id}_cv`, `placement.in${index + 1}`],
    ]),
    ['density', 'placement.p5'],
    ['placement.out1', 'texture.p4'],
    ['density', 'texture.p5'],
    ['freeze', 'texture.in4'],
    ['freeze_in', 'texture.in4'],
    ['in_l', 'texture.in1'],
    ['in_r', 'texture.in2'],
    ['in_l', 'modulation.in6'],
    ['in_r', 'modulation.in7'],
    ['pitch_cv', 'texture.p6'],
    ['pitch', 'texture.p7'],
    ['quality', 'quality_choice.a'],
    ['quality_choice.out', 'texture.p2'],
    ['assign', 'assign_choice.a'],
    ['assign_choice.out', 'mixing.in2'],
    ...[0, 1, 2, 3].map((index): ModuleSpec['wires'][number] => [
      `quality_choice.lamp${index + 1}`,
      `quality${index}`,
    ]),
    ...[0, 1, 2].flatMap((index): ModuleSpec['wires'] => [
      [`assign_choice.lamp${index + 1}`, `assign${index}`],
      ['assign_choice.lamp4', `assign${index}`],
    ]),
    ['assign_cv', 'mixing.in1'],
    ['feedback', 'mixing.p1'],
    ['mix', 'mixing.p2'],
    ['reverb', 'mixing.p3'],
    ['mixing.out1', 'texture.p1'],
    ...(['l', 'r'] as const).flatMap((side, index): ModuleSpec['wires'] => [
      [`texture.out${index + 3}`, `blend_${side}.a`],
      [`texture.out${index + 1}`, `blend_${side}.b`],
      ['mixing.out2', `blend_${side}.mixCv`],
      [`blend_${side}.out`, side === 'l' ? 'room.left' : 'room.right'],
      [`blend_${side}.out`, `space_${side}.a`],
      [side === 'l' ? 'room.outLeft' : 'room.outRight', `space_${side}.b`],
      ['mixing.out3', `space_${side}.mixCv`],
      [`space_${side}.out`, `out_${side}`],
    ]),
  ],
});
