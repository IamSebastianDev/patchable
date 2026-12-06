import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { grundtonPanel } from '../grundton-panel.js';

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
  tempo: ['Tempo', 'Beats per minute, at four steps to a beat, while nothing is at Clock.'],
  length: ['Length', 'How many steps the loop has.'],
  clock: ['Clock', 'An outside clock: each pulse is a step.'],
  reset: ['Reset', 'Goes back to the first step.'],
  cv: ['CV', 'The pitch of the step, 1 per octave.'],
  gate: ['Gate', 'On while a step sounds.'],
};

const name = { kind: 'label', size: 7, color: 'chalk' } as const;
const turned = { kind: 'knob', x: 135, size: 28, format: 'whole', cap: 'chalk' } as const;

/**
 * Eight faders for a melody, the one playing lit. Its overtones are lit by the
 * gate, the light moving from the left lamp to the right over the eight steps.
 */
export const grundtonSequencer: ModuleSpec = withParts(parts)({
  id: 'Grundton:Sequencer',
  name: 'Sequencer',
  manual: `## Getting started

Patch **CV** to an oscillator’s V/Oct input and **Gate** to an envelope. Set the faders for pitches and the pads for sounding steps.

Set **Tempo** and **Length** for the internal loop. Patch **Clock** to follow another rhythm and **Reset** to return to the start.`,
  creator: 'Grundton',
  description: 'Eight-step sequencer with a fader and a pad for each step.',
  category: 'Sequencers',
  tags: ['sequencer'],
  hp: 12,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 12, title: 'Sequencer' }),
    ...steps.flatMap(({ step, note, x }): Control[] => [
      // Drawn in the cap of its fader, which it lights while its step plays.
      {
        kind: 'led',
        id: `lamp${step}`,
        essential: true,
        x,
        y: 80,
        behaviour: 'gate',
        color: 'chalk',
      },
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
    // Jacks to the left, in on the upper row and out below; knobs to the right.
    { kind: 'jack', id: 'clock', x: 22.5, y: 278, dir: 'in', gate: true },
    { kind: 'jack', id: 'reset', x: 67.5, y: 278, dir: 'in', gate: true },
    { kind: 'jack', id: 'cv', x: 22.5, y: 331, dir: 'out' },
    { kind: 'jack', id: 'gate', x: 67.5, y: 331, dir: 'out', gate: true },
    { ...turned, id: 'tempo', y: 278, min: 40, max: 240, default: 120 },
    { ...turned, id: 'length', y: 330, min: 1, max: 8, default: 8 },
    { ...name, id: 'clock_name', x: 22.5, y: 301, text: 'Clock' },
    { ...name, id: 'reset_name', x: 67.5, y: 301, text: 'Reset' },
    { ...name, id: 'cv_name', x: 22.5, y: 354, text: 'CV', plate: true },
    { ...name, id: 'gate_name', x: 67.5, y: 354, text: 'Gate', plate: true },
    { ...name, id: 'tempo_name', x: 135, y: 301, text: 'Tempo' },
    { ...name, id: 'length_name', x: 135, y: 354, text: 'Length' },
  ],
  // A core that counts and two blocks of four steps, which give the notes.
  nodes: [
    { id: 'seq', type: 'sequencer' },
    { id: 'low', type: 'steps', params: { from: 1 } },
    { id: 'high', type: 'steps', params: { from: 5 } },
    // How far along the eight the playing step is, from 0 at the first to 1.
    { id: 'where', type: 'gain', params: { gain: 1 / 7 } },
    // The right lamp's share of the gate; what it takes, the left one loses.
    { id: 'rightward', type: 'gain', params: { gain: 0 } },
    { id: 'taken', type: 'gain', params: { gain: -1 } },
  ],
  wires: [
    ['clock', 'seq.clock'],
    ['tempo', 'seq.tempo'],
    ['reset', 'seq.reset'],
    ['length', 'seq.length'],
    ['seq.position', 'where.in'],
    ['where.out', 'rightward.gain'],
    ['rightward.out', 'lamp_right'],
    ['rightward.out', 'taken.in'],
    ['taken.out', 'lamp_left'],
    ...['low', 'high'].flatMap((block): [string, string][] => [
      ['seq.position', `${block}.position`],
      ['seq.gate', `${block}.pulse`],
      [`${block}.cv`, 'cv'],
      [`${block}.gate`, 'gate'],
      [`${block}.gate`, 'rightward.in'],
      [`${block}.gate`, 'lamp_left'],
    ]),
    ...steps.flatMap(({ step, block, own }): [string, string][] => [
      [`step${step}`, `${block}.step${own}`],
      [`on${step}`, `${block}.on${own}`],
      [`${block}.lamp${own}`, `lamp${step}`],
    ]),
  ],
});
