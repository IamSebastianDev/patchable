import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { grundtonPanel } from '../grundton-panel.js';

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

/** The two channels, side by side, each with the lamp it lights. */
const channels = [
  { id: 'a', letter: 'A', x: 52.5, lamp: 'lamp_left' },
  { id: 'b', letter: 'B', x: 157.5, lamp: 'lamp_right' },
];

/** The four knobs in a row, in the order of their names. */
const knobs = [
  { id: 'time', text: 'Time', min: 0.001, max: 5, default: 0.01, curve: 'exp', format: 'time' },
  { id: 'trigger', text: 'Trigger', min: -1, max: 1, default: 0 },
  { id: 'a_scale', text: 'Scale A', min: 0.1, max: 10, default: 1, curve: 'exp' },
  { id: 'b_scale', text: 'Scale B', min: 0.1, max: 10, default: 1, curve: 'exp' },
] as const;

const name = { kind: 'label', size: 7, color: 'chalk' } as const;

/**
 * Two signals to look at, one over the other. Each passes straight through, so it
 * can sit in the middle of a patch; the scales change only what is drawn. Each
 * lights its side of the overtones.
 */
export const grundtonScope: ModuleSpec = withParts(parts)({
  id: 'Grundton:Scope',
  name: 'Scope',
  manual: `## Getting started

Patch a signal to **In A** to see it, and optionally another to **In B**. Use **Scale A** and **Scale B** to fit them on screen.

Adjust **Time** and **Trigger** to hold a repeating wave still. The **Thru** jacks pass the signals onward unchanged.`,
  creator: 'Grundton',
  description: 'Two channel oscilloscope for seeing what a patch is doing.',
  category: 'Utilities',
  tags: ['scope', 'oscilloscope'],
  hp: 14,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 14, title: 'Scope' }),
    { kind: 'display', id: 'view', x: 105, y: 137, size: 186, height: 116 },
    ...knobs.flatMap(({ text, ...knob }, index): Control[] => {
      const x = 30 + index * 50;

      return [
        { ...knob, kind: 'knob', x, y: 218, size: 28, cap: 'chalk' },
        { kind: 'label', id: `${knob.id}_name`, x, y: 240, text, size: 7 },
      ];
    }),
    ...channels.flatMap(({ id, letter, x }): Control[] => [
      { kind: 'jack', id: `${id}_in`, x, y: 284, dir: 'in' },
      { ...name, id: `${id}_in_name`, x, y: 307, text: `In ${letter}` },
      { kind: 'jack', id: `${id}_thru`, x, y: 332, dir: 'out' },
      { ...name, id: `${id}_thru_name`, x, y: 355, text: `Thru ${letter}`, plate: true },
    ]),
  ],
  nodes: [
    { id: 'watch', type: 'scope' },
    { id: 'a_gain', type: 'gain' },
    { id: 'b_gain', type: 'gain' },
  ],
  wires: [
    ...channels.flatMap(({ id, lamp }): [string, string][] => [
      [`${id}_in`, `${id}_thru`],
      [`${id}_in`, `${id}_gain.in`],
      [`${id}_in`, lamp],
      [`${id}_scale`, `${id}_gain.gain`],
      [`${id}_gain.out`, `watch.${id}`],
    ]),
    ['time', 'watch.time'],
    ['trigger', 'watch.trigger'],
    ['watch.trace', 'view'],
  ],
});
