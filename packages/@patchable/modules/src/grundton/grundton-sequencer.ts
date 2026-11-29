import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';
import { grundtonPanel } from './grundton-panel.js';

/** A line to start with, in semitones above C1. */
const tune = [0, 3, 7, 10, 12, 10, 7, 3];

/** Eight steps side by side, each with the block of the sequence that holds it. */
const steps = tune.map((note, index) => ({
  step: index + 1,
  note,
  block: index < 4 ? 'low' : 'high',
  own: (index % 4) + 1,
  x: 13.5 + index * 21.9,
}));

const parts: PartTexts = {
  ...Object.fromEntries(
    steps.flatMap(({ step }) => [
      [`step${step}`, [`Note ${step}`, `The pitch of step ${step}.`] as const],
      [`on${step}`, [`Step ${step} on`, `Step ${step} rests while off.`] as const],
    ]),
  ),
  length: ['Length', 'How many steps the loop has.'],
  clock: ['Clock', 'Each pulse is a step. Unpatched, it runs at 120 beats a minute.'],
  reset: ['Reset', 'Goes back to the first step.'],
  cv: ['CV', 'The pitch of the step, 1 per octave.'],
  gate: ['Gate', 'On while a step sounds.'],
};

const name = { kind: 'label', size: 7, color: 'chalk' } as const;

/** Eight faders for a melody, the one playing lit, its overtones lit by the gate. */
export const grundtonSequencer: ModuleSpec = withParts(parts)({
  name: 'Grundton Sequencer',
  creator: 'Grundton',
  description: 'Eight-step sequencer with a fader and a pad for each step.',
  category: 'Sources',
  tags: ['sequencer'],
  hp: 12,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 12, title: 'Sequencer' }),
    ...steps.flatMap(({ step, note, x }): Control[] => [
      // Drawn in the cap of its fader, which it lights while its step plays.
      { kind: 'led', id: `lamp${step}`, x, y: 80, behaviour: 'gate', color: 'moss' },
      {
        kind: 'slider',
        id: `step${step}`,
        x,
        y: 146,
        size: 124,
        min: 0,
        max: 24,
        default: note,
        format: 'note',
        style: 'upright',
        cap: 'chalk',
        lamp: `lamp${step}`,
      },
      {
        kind: 'button',
        id: `on${step}`,
        x,
        y: 230,
        size: 14,
        mode: 'toggle',
        shape: 'square',
        default: true,
        cap: 'chalk',
        color: 'chalk',
      },
    ]),
    { kind: 'jack', id: 'clock', x: 22.5, y: 278, dir: 'in', gate: true },
    { kind: 'jack', id: 'reset', x: 67.5, y: 278, dir: 'in', gate: true },
    {
      kind: 'knob',
      id: 'length',
      x: 135,
      y: 280,
      size: 28,
      min: 1,
      max: 8,
      default: 8,
      format: 'whole',
      cap: 'chalk',
    },
    { kind: 'jack', id: 'cv', x: 112.5, y: 331, dir: 'out' },
    { kind: 'jack', id: 'gate', x: 157.5, y: 331, dir: 'out', gate: true },
    { ...name, id: 'clock_name', x: 22.5, y: 301, text: 'Clock' },
    { ...name, id: 'reset_name', x: 67.5, y: 301, text: 'Reset' },
    { ...name, id: 'length_name', x: 135, y: 304, text: 'Length' },
    { ...name, id: 'cv_name', x: 112.5, y: 354, text: 'CV', plate: true },
    { ...name, id: 'gate_name', x: 157.5, y: 354, text: 'Gate', plate: true },
  ],
  // A core that counts and two blocks of four steps, which give the notes.
  nodes: [
    { id: 'seq', type: 'sequencer' },
    { id: 'low', type: 'steps', params: { from: 1 } },
    { id: 'high', type: 'steps', params: { from: 5 } },
  ],
  wires: [
    ['clock', 'seq.clock'],
    ['reset', 'seq.reset'],
    ['length', 'seq.length'],
    ...['low', 'high'].flatMap((block): [string, string][] => [
      ['seq.position', `${block}.position`],
      ['seq.gate', `${block}.pulse`],
      [`${block}.cv`, 'cv'],
      [`${block}.gate`, 'gate'],
      [`${block}.gate`, 'lamp_left'],
      [`${block}.gate`, 'lamp_right'],
    ]),
    ...steps.flatMap(({ step, block, own }): [string, string][] => [
      [`step${step}`, `${block}.step${own}`],
      [`on${step}`, `${block}.on${own}`],
      [`${block}.lamp${own}`, `lamp${step}`],
    ]),
  ],
});
