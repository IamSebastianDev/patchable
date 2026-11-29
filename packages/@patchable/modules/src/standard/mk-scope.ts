import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  time: ['Time', 'How long the width of the screen lasts.'],
  trigger: ['Trigger', 'The level A rises through to start a sweep, which holds a wave still.'],
  a_scale: ['Scale A', 'How large channel A is drawn.'],
  b_scale: ['Scale B', 'How large channel B is drawn.'],
  a_in: ['In A', 'The signal drawn as channel A, which also sets off the sweep.'],
  a_thru: ['Thru A', 'In A, passed on unchanged.'],
  b_in: ['In B', 'The signal drawn as channel B, in blue.'],
  b_thru: ['Thru B', 'In B, passed on unchanged.'],
};

/** The two channels, side by side. */
const channels = [
  { id: 'a', letter: 'A', x: 55, in: 28, thru: 78 },
  { id: 'b', letter: 'B', x: 155, in: 132, thru: 182 },
];

/**
 * Two signals to look at, one over the other. Each passes straight through, so it
 * can sit in the middle of a patch; the scales change only what is drawn.
 */
export const mkScope: ModuleSpec = withParts(parts)({
  name: 'MK SCOPE',
  creator: 'Make Krach',
  description: 'Two channel oscilloscope for seeing what a patch is doing.',
  label: 'MK SCOPE',
  category: 'Utility',
  tags: ['scope', 'oscilloscope'],
  hp: 14,
  color: 'graphite',
  finish: 'machined',
  controls: [
    { id: 'view', kind: 'display', x: 105, y: 108, size: 186, height: 136 },
    {
      id: 'time',
      kind: 'knob',
      x: 55,
      y: 212,
      min: 0.001,
      max: 5,
      default: 0.01,
      size: 32,
      curve: 'exp',
      format: 'time',
    },
    { id: 'trigger', kind: 'knob', x: 155, y: 212, min: -1, max: 1, default: 0, size: 32 },
    { id: 'time_name', kind: 'label', text: 'Time', x: 55, y: 235 },
    { id: 'trigger_name', kind: 'label', text: 'Trigger', x: 155, y: 235 },
    ...channels.flatMap((channel): ModuleSpec['controls'] => [
      {
        id: `${channel.id}_scale`,
        kind: 'knob',
        x: channel.x,
        y: 268,
        min: 0.1,
        max: 10,
        default: 1,
        size: 32,
        curve: 'exp',
      },
      {
        id: `${channel.id}_scale_name`,
        kind: 'label',
        text: `Scale ${channel.letter}`,
        x: channel.x,
        y: 291,
      },
      { id: `${channel.id}_in`, kind: 'jack', dir: 'in', x: channel.in, y: 328 },
      { id: `${channel.id}_thru`, kind: 'jack', dir: 'out', x: channel.thru, y: 328 },
      {
        id: `${channel.id}_in_name`,
        kind: 'label',
        text: `In ${channel.letter}`,
        x: channel.in,
        y: 355,
      },
      {
        id: `${channel.id}_thru_name`,
        kind: 'label',
        text: 'Thru',
        x: channel.thru,
        y: 355,
        plate: true,
      },
    ]),
  ],
  nodes: [
    { id: 'watch', type: 'scope' },
    { id: 'a_gain', type: 'gain' },
    { id: 'b_gain', type: 'gain' },
  ],
  wires: [
    ...channels.flatMap(({ id }): [string, string][] => [
      [`${id}_in`, `${id}_thru`],
      [`${id}_in`, `${id}_gain.in`],
      [`${id}_scale`, `${id}_gain.gain`],
      [`${id}_gain.out`, `watch.${id}`],
    ]),
    ['time', 'watch.time'],
    ['trigger', 'watch.trigger'],
    ['watch.trace', 'view'],
  ],
});
