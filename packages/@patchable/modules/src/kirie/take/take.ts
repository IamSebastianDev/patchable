import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { kirieHeader, kirieLabel, kirieMaker } from '../kirie-panel.js';
import { takeArt } from './take-art.js';

const CHANNELS = [
  { n: 1, x: 28, jack: 30 },
  { n: 2, x: 92, jack: 90 },
] as const;

type Channel = (typeof CHANNELS)[number];

type Nodes = NonNullable<ModuleSpec['nodes']>;
type Wires = NonNullable<ModuleSpec['wires']>;

const parts: PartTexts = Object.fromEntries(
  CHANNELS.flatMap(({ n }) => [
    [`level${n}`, [`Level ${n}`, 'How far the channel stands open by itself.']],
    [`amount${n}`, [`CV amount ${n}`, 'How far CV opens the channel.']],
    [`cv${n}`, [`CV ${n}`, 'A voltage that sets how loud the channel is, such as an envelope.']],
    [`in${n}`, [`In ${n}`, 'The signal to make louder or softer.']],
    [`out${n}`, [`Out ${n}`, 'The signal, as loud as Level and CV allow.']],
  ]),
);

/** A shape of the picture. */
const ink = (id: keyof typeof takeArt, color: 'coal' | 'chalk') =>
  ({ kind: 'line', id, x: 0, y: 0, d: takeArt[id], width: 0, filled: true, color }) as const;

const picture: Control[] = [
  { kind: 'decal', id: 'moon', shape: 'circle', x: 60, y: 90, size: 62, color: 'vermilion' },
  ink('cane', 'coal'),
  ink('shine', 'chalk'),
  ink('joints', 'coal'),
  ink('leaves', 'coal'),
  ink('earth', 'coal'),
];

const dark = { size: 8, color: 'coal' } as const;
const pale = { size: 8, color: 'chalk' } as const;

const controlsOf = ({ n, x, jack }: Channel): Control[] => [
  { kind: 'knob', id: `level${n}`, x, y: 139, size: 32, min: 0, max: 1, default: 0, cap: 'coal' },
  kirieLabel({ id: `level${n}_name`, x, y: 166, text: 'Level', ...dark }),
  { kind: 'knob', id: `amount${n}`, x, y: 188, size: 25, min: 0, max: 1, default: 1, cap: 'coal' },
  kirieLabel({ id: `amount${n}_name`, x, y: 209, text: 'CV', ...dark }),
  { kind: 'led', id: `lamp${n}`, x, y: 222, size: 7, color: 'vermilion' },
  { kind: 'jack', id: `cv${n}`, x: jack, y: 253, dir: 'in' },
  { kind: 'jack', id: `in${n}`, x: jack, y: 293, dir: 'in' },
  { kind: 'jack', id: `out${n}`, x: jack, y: 333, dir: 'out' },
  kirieLabel({ id: `cv${n}_name`, x: jack, y: 272, text: 'CV', ...pale }),
  kirieLabel({ id: `in${n}_name`, x: jack, y: 312, text: 'In', ...pale }),
  kirieLabel({ id: `out${n}_name`, x: jack, y: 352, text: 'Out', ...pale }),
];

/*
 * Level and CV add up, and are kept between 0 and 1, so that a CV below zero
 * closes the channel and never turns the signal over: moved to either side of
 * zero, clipped, and moved back.
 */
const nodesOf = ({ n }: Channel): Nodes => [
  { id: `held${n}`, type: 'constantSource' },
  { id: `depth${n}`, type: 'gain' },
  { id: `clamp${n}`, type: 'shaper', params: { curve: 'clip', drive: 2 } },
  { id: `level${n}`, type: 'gain', params: { gain: 0.5 } },
  { id: `amp${n}`, type: 'gain', params: { gain: 0 } },
];

const wiresOf = ({ n }: Channel): Wires => [
  [`level${n}`, `held${n}.offset`],
  [`amount${n}`, `depth${n}.gain`],
  [`cv${n}`, `depth${n}.in`],
  [`held${n}.out`, `clamp${n}.in`],
  [`depth${n}.out`, `clamp${n}.in`],
  ['centre.out', `clamp${n}.in`],
  [`clamp${n}.out`, `level${n}.in`],
  ['lift.out', `amp${n}.gain`],
  [`level${n}.out`, `amp${n}.gain`],
  [`in${n}`, `amp${n}.in`],
  [`amp${n}.out`, `out${n}`],
  [`level${n}.out`, `lamp${n}`],
  ['lift.out', `lamp${n}`],
];

/** Two amplifiers, one to each side of a bamboo cane. */
export const take: ModuleSpec = withParts(parts)({
  id: 'Kirie:Take',
  name: 'Take',
  creator: 'Kirie',
  description: 'Two plain amplifiers: each as loud as its knob and its CV say.',
  category: 'Amplifiers',
  tags: ['vca', 'amplifier', 'dual', 'volume'],
  manual: `## Getting started

Patch a sound to **In** and take **Out** to your output. Patch an envelope to **CV**: the sound follows it, as far as the **CV** knob lets it.

## By hand

**Level** opens a channel by itself, so it works as a volume knob, and for control signals as well as sound. The two channels are the same and apart. Patch both outputs into one input to mix them.`,
  hp: 8,
  color: 'chalk',
  finish: 'moulded',
  label: '',
  controls: [
    ...picture,
    ...kirieHeader({ name: 'Take', type: 'dual VCA', widths: [56, 37], kana: 'たけ', seal: '竹' }),
    {
      kind: 'decal',
      id: 'plate',
      shape: 'square',
      x: 60,
      y: 339,
      size: 106,
      height: 43,
      color: 'vermilion',
    },
    ...CHANNELS.flatMap(controlsOf),
    kirieMaker,
  ],
  nodes: [
    { id: 'centre', type: 'constantSource', params: { offset: -0.5 } },
    { id: 'lift', type: 'constantSource', params: { offset: 0.5 } },
    ...CHANNELS.flatMap(nodesOf),
  ],
  wires: CHANNELS.flatMap(wiresOf),
});
