import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { iterRetisChannel } from './iter-retis-channel.js';
import { iterRetisLights } from './iter-retis-lights.js';
import { iterRetisTransport } from './iter-retis-transport.js';

const channels = [
  { index: 0, number: 'I', color: 'chalk', x: 25 },
  { index: 1, number: 'II', color: 'linen', x: 58 },
  { index: 2, number: 'III', color: 'sage', x: 91 },
  { index: 3, number: 'IV', color: 'pewter', x: 124 },
] as const;

const pads = Array.from({ length: 16 }, (_, index) => ({
  index,
  id: `pad${index + 1}`,
  row: Math.floor(index / 4),
  column: index % 4,
  x: 25 + (index % 4) * 33,
  y: 96 + Math.floor(index / 4) * 33,
}));

const label = { kind: 'label', size: 7, color: 'chalk', style: 'mono' } as const;
const button = { kind: 'button', shape: 'square', cap: 'coal', color: 'chalk', size: 18 } as const;
const rows = [0, 1, 2, 3];

const padNodes = pads
  .filter(({ column }) => column > 0)
  .map(({ id, column }) => ({
    id: `${id}_bit`,
    type: 'gain',
    params: { gain: 2 ** column },
  }));
const channelNodes = channels.map(({ index }) => ({
  id: `voice${index + 1}`,
  type: 'firmware',
  code: iterRetisChannel,
  params: { p3: index },
}));
const lightNodes = channels.flatMap(({ index }) =>
  rows.map((row) => ({
    id: `lights${index + 1}_${row}`,
    type: 'firmware',
    code: iterRetisLights,
    params: { p1: index, p2: row * 4 },
  })),
);

type Caption = {
  readonly id: string;
  readonly text: string;
  readonly x: number;
  readonly y: number;
};

/** Angular black ink reaches up around each control, leaving the grid on bare metal. */
const caption = ({ id, text, x, y }: Caption): Control[] => [
  {
    kind: 'line',
    id: `${id}_plate`,
    x,
    y,
    color: 'coal',
    filled: true,
    width: 0,
    d: 'M -14 -5 L -9 -19 L 11 -15 L 14 3 L 7 7 H -14 Z',
  },
  { ...label, id: `${id}_name`, text, x, y },
];

const parts: PartTexts = {
  channel: [
    'Channel',
    'Cycles through four channels. All four keep playing; the pads edit only the chosen channel.',
  ],
  select: [
    'Select',
    'Stages pitch edits while the original pattern plays. Press again to apply all edits, with no cancel.',
  ],
  tune: [
    'Tune',
    'In Select, turning sets the selected pad’s note from C4 to C8, shown by the knob while tuning. Selecting alone does not change a note.',
  ],
  step: [
    'Step',
    'Advances one step and gives a 10 ms pulse while Clock is unpatched. Has no effect with a clock cable.',
  ],
  clock: [
    'Clock',
    'Each rising edge advances all four channels. A patched clock disables manual Step, even while silent.',
  ],
  reset: [
    'Reset',
    'Returns to the beginning without a pulse. The next clock or manual step plays step 1.',
  ],
  beat: [
    'Beat',
    'A pulse on steps 1, 5, 9 and 13, following the clock pulse or a 10 ms manual step.',
  ],
  loop: ['Loop', 'A pulse on step 1, following the clock pulse or a 10 ms manual step.'],
  ...Object.fromEntries(
    pads.map(({ id, index }) => [
      id,
      [
        `Pad ${index + 1}`,
        'Press to enable or disable this step on the chosen channel. In Select, chooses the pad to tune without toggling it.',
      ] as const,
    ]),
  ),
  ...Object.fromEntries(
    channels.flatMap(({ index, number }) => [
      [`cv${index + 1}`, [`CV ${number}`, 'Pitch at 1 per octave, held through rests.'] as const],
      [
        `gate${index + 1}`,
        [
          `Gate ${number}`,
          'Follows the clock while the channel’s current step is enabled.',
        ] as const,
      ],
    ]),
  ),
};

/** Four melodies behind sixteen pads, with a staged edit layer and one shared clock. */
export const iterRetis: ModuleSpec = withParts(parts)({
  id: 'Opus Machima:Iter Retis',
  name: 'Iter Retis',
  manual: `## Getting started

Patch a channel’s **CV** and **Gate** to a voice. Use **Channel** to choose which of the four patterns the pads edit, and toggle pads to enable steps.

Patch **Clock**, or press **Step** while Clock is unpatched. To edit pitches, press **Select**, choose a pad, turn **Tune**, then press Select again to apply the staged edits.`,
  creator: 'Opus Machima',
  description:
    'Four-channel 16-step matrix sequencer with staged pitch editing, manual stepping and held pitch through rests.',
  category: 'Sequencers',
  tags: ['sequencer', 'matrix', 'pitch', 'gate', 'four channels'],
  hp: 10,
  color: 'aluminium',
  finish: 'machined',
  controls: [
    { ...label, id: 'title', x: 75, y: 18, text: 'Iter Retis', color: 'coal', size: 11 },
    { ...label, id: 'maker', x: 75, y: 374, text: 'Opus Machima', color: 'coal', size: 6 },
    { ...button, id: 'step', x: 25, y: 48 },
    { ...button, id: 'channel', x: 58, y: 48 },
    { ...button, id: 'select', x: 91, y: 48, mode: 'toggle' },
    {
      kind: 'knob',
      id: 'tune',
      x: 124,
      y: 48,
      size: 18,
      cap: 'coal',
      min: 36,
      max: 84,
      default: 36,
      format: 'note',
    },
    ...caption({ id: 'step', text: 'Step', x: 25, y: 67 }),
    ...caption({ id: 'channel', text: 'Ch', x: 58, y: 67 }),
    ...caption({ id: 'select', text: 'Sel', x: 91, y: 67 }),
    ...caption({ id: 'tune', text: 'Tune', x: 124, y: 67 }),
    ...pads.flatMap(({ id, x, y }): Control[] => [
      ...channels.map(({ index: channel, color }): Control => ({
        kind: 'led',
        id: `${id}_light${channel + 1}`,
        essential: true,
        x,
        y,
        color,
      })),
      {
        ...button,
        id,
        x,
        y,
        size: 32,
        lamp: channels.map(({ index: channel }) => `${id}_light${channel + 1}`),
      },
    ]),
    {
      kind: 'line',
      id: 'outputs_rule',
      x: 10,
      y: 219,
      d: 'M 0 0 H 130',
      width: 0.75,
      color: 'coal',
    },
    ...channels.flatMap(({ index, number, x }): Control[] => [
      { kind: 'jack', id: `gate${index + 1}`, x, y: 243, dir: 'out', gate: true },
      { kind: 'jack', id: `cv${index + 1}`, x, y: 288, dir: 'out' },
      ...caption({ id: `gate${index + 1}`, text: `G ${number}`, x, y: 265 }),
      ...caption({ id: `cv${index + 1}`, text: `CV ${number}`, x, y: 310 }),
    ]),
    {
      kind: 'line',
      id: 'utility_rule',
      x: 10,
      y: 324,
      d: 'M 0 0 H 130',
      width: 0.75,
      color: 'coal',
    },
    { kind: 'jack', id: 'reset', x: 25, y: 345, dir: 'in', gate: true },
    { kind: 'jack', id: 'clock', x: 58, y: 345, dir: 'in', gate: true },
    { kind: 'jack', id: 'beat', x: 91, y: 345, dir: 'out', gate: true },
    { kind: 'jack', id: 'loop', x: 124, y: 345, dir: 'out', gate: true },
    ...caption({ id: 'reset', text: 'Rst', x: 25, y: 363 }),
    ...caption({ id: 'clock', text: 'Clk', x: 58, y: 363 }),
    ...caption({ id: 'beat', text: 'Beat', x: 91, y: 363 }),
    ...caption({ id: 'loop', text: 'Loop', x: 124, y: 363 }),
  ],
  nodes: [
    { id: 'transport', type: 'firmware', code: iterRetisTransport },
    { id: 'channel', type: 'chooser', params: { count: 4 } },
    // Four weighted buttons share an input, leaving room for the transport and
    // channel selection on each channel's eight-input firmware.
    ...padNodes,
    ...channelNodes,
    ...lightNodes,
  ],
  wires: [
    ['clock', 'transport.in1'],
    ['reset', 'transport.in2'],
    ['step', 'transport.in3'],
    ['transport.out3', 'beat'],
    ['transport.out4', 'loop'],
    ['channel', 'channel.a'],
    ...pads
      .filter(({ column }) => column > 0)
      .map(({ id }): [string, string] => [id, `${id}_bit.in`]),
    ...channels.flatMap(({ index }): ModuleSpec['wires'] => {
      const voice = `voice${index + 1}`;

      const feeds: [string, string][] = [
        ['channel.out', `${voice}.in7`],
        ['transport.out1', `${voice}.in5`],
        ['transport.out2', `${voice}.in6`],
        ['tune', `${voice}.p1`],
        ['select', `${voice}.p2`],
        [`${voice}.out1`, `cv${index + 1}`],
        [`${voice}.out2`, `gate${index + 1}`],
      ];
      const pressed = pads.map(({ id, column, row }): [string, string] => [
        column === 0 ? id : `${id}_bit.out`,
        `${voice}.in${row + 1}`,
      ]);
      const lamps = rows.flatMap((row) => {
        const lights = `lights${index + 1}_${row}`;
        const listen: [string, string][] = [
          [`${voice}.out3`, `${lights}.in1`],
          [`${voice}.out4`, `${lights}.in2`],
          ['channel.out', `${lights}.in3`],
          ['transport.out1', `${lights}.in4`],
          ['select', `${lights}.p3`],
        ];
        const shine = [0, 1, 2, 3].map((column): [string, string] => [
          `${lights}.out${column + 1}`,
          `pad${row * 4 + column + 1}_light${index + 1}`,
        ]);

        return listen.concat(shine);
      });

      return feeds.concat(pressed, lamps);
    }),
  ],
});
