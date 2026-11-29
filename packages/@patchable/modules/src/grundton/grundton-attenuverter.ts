import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';
import { grundtonPanel } from './grundton-panel.js';

/** The two channels, one above the other: where its knob and its jacks sit. */
const channels = [
  { side: 'a', name: 'A', knob: 92, input: 136, output: 184 },
  { side: 'b', name: 'B', knob: 236, input: 282, output: 331 },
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

const jack = { x: 30 } as const;
const name = { kind: 'label', x: 30, size: 7, color: 'chalk' } as const;

/** Twice over, a signal made smaller or turned upside down. A lamp each. */
export const grundtonAttenuverter: ModuleSpec = withParts(parts)({
  name: 'Grundton Attenuverter',
  creator: 'Grundton',
  description: 'Two attenuverters: each scales a signal, or turns it upside down.',
  category: 'Utility',
  tags: ['attenuverter', 'attenuator'],
  hp: 4,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 4, title: 'Att', ruled: false }),
    ...channels.flatMap(({ side, knob, input, output }): Control[] => [
      {
        kind: 'knob',
        id: `${side}_amount`,
        x: 30,
        y: knob,
        size: 28,
        min: -1,
        max: 1,
        default: 1,
        cap: 'chalk',
      },
      { kind: 'jack', id: `${side}_in`, y: input, dir: 'in', ...jack },
      { ...name, id: `${side}_in_name`, y: input + 23, text: 'In' },
      { kind: 'jack', id: `${side}_out`, y: output, dir: 'out', ...jack },
      { ...name, id: `${side}_out_name`, y: output + 23, text: 'Out', plate: true },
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
