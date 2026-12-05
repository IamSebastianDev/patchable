import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { kirieHeader } from '../panel/header.js';
import { kirieInk } from '../panel/ink.js';
import { kirieJack } from '../panel/jack.js';
import { kirieLabel } from '../panel/label.js';
import { kirieMaker } from '../panel/maker.js';
import { kiriePlate } from '../panel/plate.js';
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

const ink = kirieInk(takeArt);

const picture: Control[] = [
  { kind: 'decal', id: 'moon', shape: 'circle', x: 60, y: 90, size: 62, color: 'vermilion' },
  ink('cane'),
  ink('shine', 'chalk'),
  ink('joints'),
  ink('leaves'),
  ink('earth'),
];

const dark = { size: 8, color: 'coal' } as const;

const controlsOf = ({ n, x, jack }: Channel): Control[] => [
  { kind: 'knob', id: `level${n}`, x, y: 139, size: 32, min: 0, max: 1, default: 0, cap: 'coal' },
  kirieLabel({ id: `level${n}_name`, x, y: 166, text: 'Level', ...dark }),
  { kind: 'knob', id: `amount${n}`, x, y: 188, size: 25, min: 0, max: 1, default: 1, cap: 'coal' },
  kirieLabel({ id: `amount${n}_name`, x, y: 209, text: 'CV', ...dark }),
  { kind: 'led', id: `lamp${n}`, x, y: 222, size: 7, color: 'vermilion' },
  ...kirieJack({ id: `cv${n}`, text: 'CV', x: jack, y: 253, dir: 'in' }),
  ...kirieJack({ id: `in${n}`, text: 'In', x: jack, y: 293, dir: 'in' }),
  ...kirieJack({ id: `out${n}`, text: 'Out', x: jack, y: 333, dir: 'out' }),
];

/*
 * Level and CV add up in a crossfade from nothing to one, which holds them between
 * the two: so a CV below zero closes the channel and never turns the signal over.
 */
const nodesOf = ({ n }: Channel): Nodes => [
  { id: `depth${n}`, type: 'gain' },
  { id: `open${n}`, type: 'crossfade' },
  { id: `amp${n}`, type: 'gain', params: { gain: 0 } },
];

const wiresOf = ({ n }: Channel): Wires => [
  [`amount${n}`, `depth${n}.gain`],
  [`cv${n}`, `depth${n}.in`],
  [`level${n}`, `open${n}.mix`],
  [`depth${n}.out`, `open${n}.mixCv`],
  ['one.out', `open${n}.b`],
  [`open${n}.out`, `amp${n}.gain`],
  [`in${n}`, `amp${n}.in`],
  [`amp${n}.out`, `out${n}`],
  [`open${n}.out`, `lamp${n}`],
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
    kiriePlate({ left: 7, top: 317.5 }),
    ...CHANNELS.flatMap(controlsOf),
    kirieMaker,
  ],
  nodes: [
    { id: 'one', type: 'constantSource', params: { offset: 1 } },
    ...CHANNELS.flatMap(nodesOf),
  ],
  wires: CHANNELS.flatMap(wiresOf),
});
