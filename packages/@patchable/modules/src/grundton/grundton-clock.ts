import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';
import { grundtonPanel } from './grundton-panel.js';

/*
 * Two Euclidean rhythms off the clock: so many hits spread as evenly as they go
 * over so many steps, which is where most drum patterns of the world come from.
 */
const code = `// @in1 Clock
// @in2 Reset
// @p1 A hits
// @p2 A steps
// @p3 A turn
// @p4 B hits
// @p5 B steps
// @p6 B turn
// @out1 A
// @out2 B

// Which pulse of the clock this is, from the first.
let count = -1;

return () => {
  if (rising(0, inputs[1])) count = -1;
  if (rising(1, inputs[0])) count += 1;

  for (let side = 0; side < 2; side += 1) {
    const steps = Math.max(1, Math.round(p[side * 3 + 1]));
    const hits = Math.min(steps, Math.max(0, Math.round(p[side * 3])));
    const at = (count + Math.round(p[side * 3 + 2])) % steps;
    // A step is a hit where the hits, counted out over the steps, move on.
    const hit = count >= 0 && (at * hits) % steps < hits;

    // As long as the pulse that plays it.
    out[side] = hit && inputs[0] > 0.5 ? 1 : 0;
  }
};
`;

/** The two rhythms, and how high on the panel each has its row of knobs. */
const rhythms = [
  { side: 'a', name: 'A', y: 170, hits: 4, steps: 16 },
  { side: 'b', name: 'B', y: 208, hits: 3, steps: 8 },
] as const;

/** The knobs of a rhythm, by column. */
const columns = [
  { knob: 'hits', text: 'Hits', x: 50 },
  { knob: 'steps', text: 'Steps', x: 100 },
  { knob: 'turn', text: 'Turn', x: 150 },
] as const;

/** The jacks of the divided clock, left to right. */
const divisions = [
  ['one', 'x1'],
  ['half', '/2'],
  ['third', '/3'],
  ['quarter', '/4'],
  ['eighth', '/8'],
] as const;

const parts: PartTexts = {
  tempo: ['Tempo', 'Beats per minute.'],
  ticks: ['Per beat', 'Pulses to each beat.'],
  run: ['Run', 'Stops the clock while off.'],
  clock: ['Clock', 'An outside clock, passed on instead of its own.'],
  reset: ['Reset', 'Starts the count and both rhythms again at each pulse.'],
  one: ['x1', 'Every pulse.'],
  half: ['/2', 'Every second pulse.'],
  third: ['/3', 'Every third pulse.'],
  quarter: ['/4', 'Every fourth pulse.'],
  eighth: ['/8', 'Every eighth pulse.'],
  a: ['A', 'The first Euclidean rhythm.'],
  b: ['B', 'The second Euclidean rhythm.'],
  ...Object.fromEntries(
    rhythms.flatMap(({ side, name }) => [
      [`${side}_hits`, [`${name} hits`, `How many pulses of ${name} sound.`] as const],
      [`${side}_steps`, [`${name} steps`, `How many pulses ${name} spreads them over.`] as const],
      [`${side}_turn`, [`${name} turn`, `Starts ${name} that many steps further on.`] as const],
    ]),
  ),
};

const whole = { kind: 'knob', cap: 'chalk', size: 28, format: 'whole' } as const;
const jack = { size: 7, color: 'chalk' } as const;
const output = { ...jack, plate: true } as const;

/** The jacks along a row are as far apart as five of them go. */
const column = (index: number) => 18 + index * 36;

/** A clock, its divisions and two Euclidean rhythms, a lamp for each of those. */
export const grundtonClock: ModuleSpec = withParts(parts)({
  name: 'Grundton Clock',
  creator: 'Grundton',
  description: 'Clock with divisions and two Euclidean rhythms.',
  category: 'Clock',
  tags: ['clock', 'divider', 'euclidean', 'rhythm', 'gate'],
  hp: 12,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 12, title: 'Clock' }),
    {
      kind: 'knob',
      id: 'tempo',
      x: 40,
      y: 102,
      min: 20,
      max: 300,
      default: 120,
      curve: 'exp',
      format: 'whole',
      cap: 'chalk',
    },
    { ...whole, id: 'ticks', x: 100, y: 102, min: 1, max: 8, default: 4 },
    {
      kind: 'button',
      id: 'run',
      x: 150,
      y: 102,
      mode: 'toggle',
      shape: 'square',
      default: true,
      cap: 'chalk',
    },
    { kind: 'label', id: 'tempo_name', x: 40, y: 137, text: 'Tempo' },
    { kind: 'label', id: 'ticks_name', x: 100, y: 137, text: 'x Beat' },
    { kind: 'label', id: 'run_name', x: 150, y: 137, text: 'Run' },
    ...rhythms.flatMap(({ side, name, y, hits, steps }): Control[] => [
      { kind: 'label', id: `${side}_row`, x: 16, y, text: name },
      { ...whole, id: `${side}_hits`, x: 50, y, min: 0, max: 16, default: hits },
      { ...whole, id: `${side}_steps`, x: 100, y, min: 1, max: 16, default: steps },
      { ...whole, id: `${side}_turn`, x: 150, y, min: 0, max: 15, default: 0 },
    ]),
    ...columns.map(({ knob, text, x }): Control => ({
      kind: 'label',
      id: `${knob}_name`,
      x,
      y: 235,
      text,
    })),
    { kind: 'jack', id: 'clock', x: column(0), y: 278, dir: 'in', gate: true },
    { kind: 'jack', id: 'reset', x: column(1), y: 278, dir: 'in', gate: true },
    { kind: 'jack', id: 'a', x: column(3), y: 278, dir: 'out', gate: true },
    { kind: 'jack', id: 'b', x: column(4), y: 278, dir: 'out', gate: true },
    { kind: 'label', id: 'clock_name', x: column(0), y: 301, text: 'Clock', ...jack },
    { kind: 'label', id: 'reset_name', x: column(1), y: 301, text: 'Reset', ...jack },
    { kind: 'label', id: 'a_name', x: column(3), y: 301, text: 'A', ...output },
    { kind: 'label', id: 'b_name', x: column(4), y: 301, text: 'B', ...output },
    ...divisions.flatMap(([id, text], index): Control[] => [
      { kind: 'jack', id, x: column(index), y: 331, dir: 'out', gate: true },
      { kind: 'label', id: `${id}_name`, x: column(index), y: 354, text, ...output },
    ]),
  ],
  nodes: [
    { id: 'beat', type: 'sequencer', params: { length: 1 } },
    { id: 'slower', type: 'clockDivider' },
    { id: 'spread', type: 'firmware', code },
  ],
  wires: [
    ['clock', 'beat.clock'],
    ['tempo', 'beat.tempo'],
    ['ticks', 'beat.ticks'],
    ['run', 'beat.run'],
    ['reset', 'beat.reset'],
    ['reset', 'slower.reset'],
    ['reset', 'spread.in2'],
    ['beat.gate', 'slower.clock'],
    ['beat.gate', 'spread.in1'],
    ['beat.gate', 'one'],
    ['slower.div2', 'half'],
    ['slower.div3', 'third'],
    ['slower.div4', 'quarter'],
    ['slower.div8', 'eighth'],
    ['a_hits', 'spread.p1'],
    ['a_steps', 'spread.p2'],
    ['a_turn', 'spread.p3'],
    ['b_hits', 'spread.p4'],
    ['b_steps', 'spread.p5'],
    ['b_turn', 'spread.p6'],
    ['spread.out1', 'a'],
    ['spread.out2', 'b'],
    ['spread.out1', 'lamp_left'],
    ['spread.out2', 'lamp_right'],
  ],
});
