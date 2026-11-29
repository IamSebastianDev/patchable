import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';
import { grundtonPanel } from './grundton-panel.js';

/** Its pulses are sixteenth notes, so that dividing by four gives the beat. */
const PER_BEAT = 4;

/** The clock and its slower relations, with where each one's jack sits. */
const outputs = [
  ['one', 'x1', 15, 278],
  ['half', '/2', 45, 278],
  ['quarter', '/4', 15, 331],
  ['eighth', '/8', 45, 331],
] as const;

const parts: PartTexts = {
  tempo: ['Tempo', 'Beats per minute.'],
  one: ['x1', 'Sixteenth notes: every pulse.'],
  half: ['/2', 'Eighth notes: every second pulse.'],
  quarter: ['/4', 'Every beat.'],
  eighth: ['/8', 'Every second beat.'],
};

/** One knob and four speeds, its overtones lit on the beat. */
export const grundtonClock: ModuleSpec = withParts(parts)({
  name: 'Grundton Clock',
  creator: 'Grundton',
  description: 'Clock with one tempo knob and four divisions.',
  category: 'Clock',
  tags: ['clock', 'divider', 'gate'],
  hp: 4,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 4, title: 'Clock' }),
    {
      kind: 'knob',
      id: 'tempo',
      x: 30,
      y: 105,
      size: 40,
      min: 20,
      max: 300,
      default: 120,
      curve: 'exp',
      format: 'whole',
      cap: 'chalk',
    },
    { kind: 'label', id: 'tempo_name', x: 30, y: 144, text: 'Tempo' },
    ...outputs.flatMap(([id, text, x, y]): Control[] => [
      { kind: 'jack', id, x, y, dir: 'out', gate: true },
      { kind: 'label', id: `${id}_name`, x, y: y + 23, text, size: 7, color: 'chalk', plate: true },
    ]),
  ],
  nodes: [
    { id: 'beat', type: 'sequencer', params: { length: 1, ticks: PER_BEAT } },
    { id: 'slower', type: 'clockDivider' },
  ],
  wires: [
    ['tempo', 'beat.tempo'],
    ['beat.gate', 'slower.clock'],
    ['beat.gate', 'one'],
    ['slower.div2', 'half'],
    ['slower.div4', 'quarter'],
    ['slower.div8', 'eighth'],
    ['slower.div4', 'lamp_left'],
    ['slower.div4', 'lamp_right'],
  ],
});
