import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';

const channels = [
  [1, 15],
  [2, 45],
  [3, 75],
  [4, 105],
] as const;

const parts: PartTexts = {
  ...Object.fromEntries(
    channels.flatMap(([channel]) => [
      [`in${channel}`, [`In ${channel}`, `Signal of channel ${channel}.`] as const],
      [
        `level${channel}`,
        [`Level ${channel}`, `How much of channel ${channel} is in the mix.`] as const,
      ],
      [`cv${channel}`, [`CV ${channel}`, `Modulates the level of channel ${channel}.`] as const],
      [`mute${channel}`, [`Mute ${channel}`, `Silences channel ${channel}.`] as const],
      [
        `pan${channel}`,
        [`Pan ${channel}`, `Places channel ${channel} in the stereo field.`] as const,
      ],
    ]),
  ),
  main: ['Main', 'The level of the whole stereo mix.'],
  left: ['Left', 'Left channel of the stereo mix.'],
  right: ['Right', 'Right channel of the stereo mix.'],
};

const level = {
  kind: 'slider',
  min: 0,
  max: 1,
  default: 0.5,
  size: 130,
  style: 'upright',
} as const;

const pan = {
  kind: 'knob',
  min: -1,
  max: 1,
  default: 0,
  size: 20,
  cap: 'signal',
} as const;

const mute = {
  kind: 'button',
  mode: 'toggle',
  shape: 'square',
  size: 18,
  color: 'chalk',
  cap: 'slate',
} as const;

/** Four voltage-controlled channels spread across a stereo field. */
export const mixrX2: ModuleSpec = withParts(parts)({
  id: 'Rocket to the Moon:Mixr x 2',
  name: 'Mixr x 2',
  manual: `## Getting started

Patch up to four signals into the numbered inputs and take
**Left** and **Right** to a stereo output or another module.

Adjust each channel's fader to set its level and use the pan
knobs to position signals in the stereo field.

Press a channel's mute button to silence it. Press it again
to restore its level and pan, even while CV is patched.

## Modulation

Patch a modulation signal into a channel's CV input to
modulate its level.

## Output

Use **Main** to adjust the overall stereo output without
changing the balance between individual channels.`,
  creator: 'Rocket to the Moon',
  description: 'Four-channel stereo mixer with voltage-controlled levels and individual panning.',
  category: 'Utility',
  tags: ['mixer', 'stereo', 'pan', 'volume', 'mute'],
  hp: 8,
  color: 'coal',
  finish: 'moulded',

  controls: [
    ...channels.flatMap(([channel, x]) => [
      {
        kind: 'label',
        id: `name${channel}`,
        x,
        y: 29,
        text: String(channel),
        size: 6,
        color: 'chalk',
      } as const,
      {
        kind: 'jack',
        id: `in${channel}`,
        x,
        y: 49,
        dir: 'in',
      } as const,
      {
        ...level,
        id: `level${channel}`,
        x,
        y: 133,
      },
      {
        kind: 'jack',
        id: `cv${channel}`,
        x,
        y: 221,
        dir: 'in',
      } as const,
      {
        ...mute,
        id: `mute${channel}`,
        x,
        y: 255,
      },
      {
        ...pan,
        id: `pan${channel}`,
        x,
        y: 291,
      },
    ]),

    {
      kind: 'knob',
      id: 'main',
      x: 60,
      y: 333,
      min: 0,
      max: 1,
      default: 0.5,
      curve: 'square',
      size: 35,
      cap: 'chalk',
      style: 'cap',
    },
    {
      kind: 'label',
      id: 'main_name',
      x: 60,
      y: 360,
      text: 'Main',
      size: 7,
      color: 'chalk',
    },
    {
      kind: 'jack',
      id: 'left',
      x: 15,
      y: 346,
      dir: 'out',
    },
    {
      kind: 'jack',
      id: 'right',
      x: 105,
      y: 346,
      dir: 'out',
    },
    {
      kind: 'label',
      id: 'left_name',
      x: 15,
      y: 325,
      text: 'L',
      size: 6,
      color: 'chalk',
      plate: true,
    },
    {
      kind: 'label',
      id: 'right_name',
      x: 105,
      y: 325,
      text: 'R',
      size: 6,
      color: 'chalk',
      plate: true,
    },
    { kind: 'label', id: 'label1', x: 60, y: 12, text: 'mixr x 2', style: 'deco' },
  ],

  nodes: [
    ...channels.flatMap(([channel]) => [
      {
        id: `ch${channel}`,
        type: 'gain',
        params: { gain: 0 },
      },
      // The button subtracts from unity after level and CV, silencing both.
      { id: `invert_mute${channel}`, type: 'gain', params: { gain: -1 } },
      { id: `mute_ch${channel}`, type: 'gain', params: { gain: 1 } },
      {
        id: `pan_ch${channel}`,
        type: 'pan',
      },
    ]),
    {
      id: 'sum_left',
      type: 'gain',
      params: { gain: 0 },
    },
    {
      id: 'sum_right',
      type: 'gain',
      params: { gain: 0 },
    },
  ],

  wires: [
    ...channels.flatMap(([channel]): [string, string][] => [
      [`in${channel}`, `ch${channel}.in`],
      [`level${channel}`, `ch${channel}.gain`],
      [`cv${channel}`, `ch${channel}.gain`],

      [`mute${channel}`, `invert_mute${channel}.in`],
      [`invert_mute${channel}.out`, `mute_ch${channel}.gain`],
      [`ch${channel}.out`, `mute_ch${channel}.in`],
      [`mute_ch${channel}.out`, `pan_ch${channel}.in`],
      [`pan${channel}`, `pan_ch${channel}.pan`],

      [`pan_ch${channel}.left`, 'sum_left.in'],
      [`pan_ch${channel}.right`, 'sum_right.in'],
    ]),

    ['main', 'sum_left.gain'],
    ['main', 'sum_right.gain'],

    ['sum_left.out', 'left'],
    ['sum_right.out', 'right'],
  ],
});
