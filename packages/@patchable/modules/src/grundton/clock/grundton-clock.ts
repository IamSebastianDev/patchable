import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { grundtonPanel } from '../grundton-panel.js';

/** Its pulses are sixteenth notes, so that dividing by four gives the beat. */
const PER_BEAT = 4;

/** The clock and its slower relations, with how low each one's jack sits. */
const outputs = [
  ['one', 'x1', 196],
  ['half', '/2', 242],
  ['quarter', '/4', 288],
  ['eighth', '/8', 334],
] as const;

/** One column of jacks, each with its name under it. */
const jack = { x: 30 } as const;
const name = { kind: 'label', x: 30, size: 7, color: 'chalk' } as const;

const parts: PartTexts = {
  tempo: ['Tempo', 'Beats per minute.'],
  reset: ['Reset', 'Starts the count again at each pulse.'],
  one: ['x1', 'Sixteenth notes: every pulse.'],
  half: ['/2', 'Eighth notes: every second pulse.'],
  quarter: ['/4', 'Every beat.'],
  eighth: ['/8', 'Every second beat.'],
};

/** One knob and four speeds, its overtones lit on the beat. */
export const grundtonClock: ModuleSpec = withParts(parts)({
  id: 'Grundton:Clock',
  name: 'Clock',
  manual: `## Getting started

Patch **x1** to a sequencer or other clock input, then set **Tempo**. The divided outputs give slower pulses from the same clock.

Use **Reset** to restart the count and bring divisions back into step.`,
  creator: 'Grundton',
  description: 'Clock with one tempo knob and four divisions.',
  category: 'Clocks',
  tags: ['clock', 'divider', 'gate'],
  hp: 4,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 4, title: 'Clock', ruled: false }),
    {
      kind: 'knob',
      id: 'tempo',
      x: 30,
      y: 92,
      size: 28,
      min: 20,
      max: 300,
      default: 120,
      curve: 'exp',
      format: 'whole',
      cap: 'chalk',
    },
    { kind: 'label', id: 'tempo_name', x: 30, y: 117, text: 'Tempo' },
    { kind: 'jack', id: 'reset', y: 150, dir: 'in', gate: true, ...jack },
    { ...name, id: 'reset_name', y: 169, text: 'Reset' },
    ...outputs.flatMap(([id, text, y]): Control[] => [
      { kind: 'jack', id, y, dir: 'out', gate: true, ...jack },
      { ...name, id: `${id}_name`, y: y + 19, text, plate: true },
    ]),
  ],
  nodes: [
    { id: 'beat', type: 'sequencer', params: { length: 1, ticks: PER_BEAT } },
    { id: 'slower', type: 'clockDivider' },
  ],
  wires: [
    ['tempo', 'beat.tempo'],
    ['reset', 'beat.reset'],
    ['reset', 'slower.reset'],
    ['beat.gate', 'slower.clock'],
    ['beat.gate', 'one'],
    ['slower.div2', 'half'],
    ['slower.div4', 'quarter'],
    ['slower.div8', 'eighth'],
    ['slower.div4', 'lamp_left'],
    ['slower.div4', 'lamp_right'],
  ],
});
