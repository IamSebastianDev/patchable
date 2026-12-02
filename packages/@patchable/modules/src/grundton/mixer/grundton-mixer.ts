import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { grundtonPanel } from '../grundton-panel.js';

/** The channels, and how high on the panel each has its row. */
const channels = [
  [1, 92],
  [2, 130],
  [3, 168],
  [4, 206],
] as const;

const parts: PartTexts = {
  ...Object.fromEntries(
    channels.flatMap(([channel]) => [
      [`in${channel}`, [`In ${channel}`, `Signal of channel ${channel}.`] as const],
      [
        `level${channel}`,
        [`Level ${channel}`, `How much of channel ${channel} is in the mix.`] as const,
      ],
    ]),
  ),
  main: ['Main', 'The level of the whole mix.'],
  out: ['Out', 'All four channels added together.'],
};

const level = {
  kind: 'knob',
  min: 0,
  max: 1,
  default: 0.8,
  curve: 'square',
  cap: 'chalk',
} as const;

/** Four signals into one, a row each, its overtones lit by what comes out. */
export const grundtonMixer: ModuleSpec = withParts(parts)({
  id: 'Grundton:Mixer',
  name: 'Mixer',
  manual: `## Getting started

Patch up to four signals into the numbered inputs and take **Out** to the next module. Set each channel’s level, then adjust **Main**.

Use it to combine voices or modulation signals; reduce levels if their sum is too strong.`,
  creator: 'Grundton',
  description: 'Mixes four signals, each with its own level.',
  category: 'Utility',
  tags: ['mixer'],
  hp: 8,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 8, title: 'Mixer' }),
    ...channels.flatMap(([channel, y]) => [
      { kind: 'jack', id: `in${channel}`, x: 26, y, dir: 'in' } as const,
      { kind: 'label', id: `name${channel}`, x: 57, y, text: String(channel) } as const,
      { ...level, id: `level${channel}`, x: 92, y, size: 28 },
    ]),
    { ...level, id: 'main', x: 36, y: 318 },
    { kind: 'label', id: 'main_name', x: 36, y: 354, text: 'Main', size: 7, color: 'chalk' },
    { kind: 'jack', id: 'out', x: 92, y: 331, dir: 'out' },
    {
      kind: 'label',
      id: 'out_name',
      x: 92,
      y: 354,
      text: 'Out',
      size: 7,
      color: 'chalk',
      plate: true,
    },
  ],
  nodes: [
    ...channels.map(([channel]) => ({ id: `ch${channel}`, type: 'gain', params: { gain: 0 } })),
    { id: 'sum', type: 'gain', params: { gain: 0 } },
  ],
  wires: [
    ...channels.flatMap(([channel]): [string, string][] => [
      [`in${channel}`, `ch${channel}.in`],
      [`level${channel}`, `ch${channel}.gain`],
      [`ch${channel}.out`, 'sum.in'],
    ]),
    ['main', 'sum.gain'],
    ['sum.out', 'out'],
    ['sum.out', 'lamp_left'],
    ['sum.out', 'lamp_right'],
  ],
});
