import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { grundtonPanel } from '../grundton-panel.js';

/** The two channels: how high its knob is, and the row its jacks share. */
const channels = [
  { side: 'a', name: 'A', knob: 105, row: 278 },
  { side: 'b', name: 'B', knob: 185, row: 331 },
] as const;

const parts: PartTexts = Object.fromEntries(
  channels.flatMap(({ side, name }) => [
    [
      `${side}_amount`,
      [`Amount ${name}`, 'Scales the signal. Below zero it is turned upside down.'] as const,
    ],
    [`${side}_in`, [`In ${name}`, 'The signal to scale.'] as const],
    [`${side}_out`, [`Out ${name}`, 'The scaled signal.'] as const],
  ]),
);

const label = { kind: 'label', size: 7, color: 'chalk' } as const;

/** Twice over, a signal made smaller or turned upside down. A lamp each. */
export const grundtonAttenuverter: ModuleSpec = withParts(parts)({
  id: 'Grundton:Attenuverter',
  name: 'Attenuverter',
  manual: `## Getting started

Patch a signal to **In A** and take **Out A** to its destination. Turn **Amount A** right to pass it, left to invert it, or to the centre to silence it.

Channel B works independently. Try inverting an envelope before sending it to a filter.`,
  creator: 'Grundton',
  description: 'Two attenuverters: each scales a signal, or turns it upside down.',
  category: 'Utilities',
  tags: ['attenuverter', 'attenuator'],
  hp: 6,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 6, title: 'Att' }),
    // Knobs above the rule, then a row to a channel: in on the left, out on the right.
    ...channels.flatMap(({ side, name, knob, row }): Control[] => [
      {
        kind: 'knob',
        id: `${side}_amount`,
        x: 45,
        y: knob,
        min: -1,
        max: 1,
        default: 1,
        cap: 'chalk',
      },
      { kind: 'label', id: `${side}_name`, x: 45, y: knob + 39, text: name },
      { kind: 'jack', id: `${side}_in`, x: 22.5, y: row, dir: 'in' },
      { ...label, id: `${side}_in_name`, x: 22.5, y: row + 23, text: `In ${name}` },
      { kind: 'jack', id: `${side}_out`, x: 67.5, y: row, dir: 'out' },
      { ...label, id: `${side}_out_name`, x: 67.5, y: row + 23, text: `Out ${name}`, plate: true },
    ]),
  ],
  nodes: channels.map(({ side }) => ({ id: `${side}_scale`, type: 'gain', params: { gain: 0 } })),
  wires: channels.flatMap(({ side }, index): [string, string][] => [
    [`${side}_in`, `${side}_scale.in`],
    [`${side}_amount`, `${side}_scale.gain`],
    [`${side}_scale.out`, `${side}_out`],
    [`${side}_scale.out`, index === 0 ? 'lamp_left' : 'lamp_right'],
  ]),
});
