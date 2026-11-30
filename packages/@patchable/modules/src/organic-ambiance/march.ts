import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

/** Sixteen steps in two rows of eight. */
const steps = Array.from({ length: 16 }, (_, index) => {
  const row = Math.floor(index / 8);

  return {
    step: index + 1,
    x: 15 + (index % 8) * 30,
    y: 62 + row * 70,
    // Which block of four holds it, and as which of them.
    block: `block${Math.floor(index / 4) + 1}`,
    own: (index % 4) + 1,
    // The ant that walks as it plays: both rows go by the same eight.
    ant: (index % 8) + 1,
  };
});

/** A hit on every beat, a softer one before the third and the fourth. */
const hits = new Map([
  [1, 1],
  [5, 0.8],
  [8, 0.4],
  [9, 1],
  [12, 0.5],
  [13, 0.8],
]);

const blocks = [1, 2, 3, 4];

/** The trail the ants keep to: how far down it is at a place across the panel. */
const ground = (x: number) => 261 - 11 * Math.sin(((x - 19) / 203) * 2 * Math.PI);

/** How large an ant is drawn, beside the measures it is given in. */
const SCALE = 0.7;

/** How far above the trail an ant's middle is, which is the length of its legs. */
const STANCE = 10;

/**
 * Eight ants in a column, each leaning as the trail does under it. `at` puts a
 * point given from an ant's middle where it falls on the panel.
 */
const ants = Array.from({ length: 8 }, (_, index) => {
  const x = 19 + index * 29;
  const y = ground(x) - STANCE * SCALE;
  const lean = Math.atan((ground(x + 8) - ground(x - 8)) / 16);
  const [cos, sin] = [Math.cos(lean) * SCALE, Math.sin(lean) * SCALE];
  const at = (dx: number, dy: number) =>
    `${(x + dx * cos - dy * sin).toFixed(1)} ${(y + dx * sin + dy * cos).toFixed(1)}`;
  const degrees = ((lean * 180) / Math.PI).toFixed(1);

  return { ant: index + 1, x, y: Math.round(y), at, degrees };
});

type Ant = (typeof ants)[number];

/** An oval along an ant, from its back end round to there again. */
const oval = ({ at, degrees }: Ant, [dx, dy, wide, tall]: readonly number[]) => {
  const size = `${wide! * SCALE} ${tall! * SCALE} ${degrees}`;

  return [
    `M ${at(dx! - wide!, dy!)}`,
    `A ${size} 0 1 ${at(dx! + wide!, dy!)}`,
    `A ${size} 0 1 ${at(dx! - wide!, dy!)} Z`,
  ].join(' ');
};

/* An ant walking right: abdomen, waist and head, as one filled shape. */
const bodies = ants
  .flatMap((ant) =>
    [
      [-6, 0, 7, 5],
      [3, 0, 3.5, 3],
      [10, -1, 4, 4],
    ].map((part) => oval(ant, part)),
  )
  .join(' ');

/* Its legs, in fine gold. */
const legs = ants
  .map(({ at }) =>
    [
      `M ${at(1, 2)} L ${at(-3, STANCE)}`,
      `M ${at(3, 3)} L ${at(3, STANCE)}`,
      `M ${at(5, 2)} L ${at(9, STANCE)}`,
    ].join(' '),
  )
  .join(' ');

/** The trail itself, edge to edge. */
const trail = Array.from(
  { length: 49 },
  (_, index) => `${index ? 'L' : 'M'} ${index * 5} ${ground(index * 5).toFixed(1)}`,
).join(' ');

const parts: PartTexts = {
  ...Object.fromEntries(
    steps.flatMap(({ step }) => [
      [`level${step}`, [`Velocity ${step}`, `How hard step ${step} hits.`] as const],
      [`hit${step}`, [`Hit ${step}`, `Step ${step} sounds while on.`] as const],
    ]),
  ),
  tempo: ['Tempo', 'Beats per minute, at four steps to a beat, while nothing is at Clock.'],
  clock: ['Clock', 'An outside clock: each pulse is a step.'],
  reset: ['Reset', 'Back to the first step.'],
  gate: ['Gate', 'On while a step that is switched on plays.'],
  velocity: ['Velocity', 'How hard the last hit was, 0 to 1.'],
};

const name = { kind: 'label', size: 8 } as const;

const picture: Control[] = [
  { kind: 'line', id: 'ants', x: 0, y: 0, d: bodies, width: 0, filled: true },
  ...ants.map(({ ant, x, y }): Control => ({
    kind: 'led',
    id: `ant${ant}`,
    x,
    y,
    size: 17,
    color: 'moss',
    behind: 'ants',
  })),
  { kind: 'line', id: 'legs', x: 0, y: 0, d: legs, width: 0.6 },
  { kind: 'line', id: 'trail', x: 0, y: 0, d: trail, width: 1.2 },
];

const stepping = steps.flatMap(({ step, x, y }): Control[] => [
  {
    kind: 'knob',
    id: `level${step}`,
    x,
    y,
    min: 0,
    max: 1,
    default: hits.get(step) ?? 0.8,
    size: 20,
    format: 'percent',
  },
  {
    kind: 'button',
    id: `hit${step}`,
    x,
    y: y + 28,
    size: 16,
    shape: 'square',
    mode: 'toggle',
    default: hits.has(step),
    color: 'chalk',
  },
  { kind: 'led', id: `step${step}`, x, y: y + 46, size: 5, color: 'moss' },
]);

const patching: Control[] = [
  { kind: 'jack', id: 'clock', dir: 'in', x: 30, y: 336, gate: true },
  { ...name, id: 'clock_name', text: 'clock', x: 30, y: 359 },
  { kind: 'jack', id: 'reset', dir: 'in', x: 72, y: 336, gate: true },
  { ...name, id: 'reset_name', text: 'reset', x: 72, y: 359 },
  {
    kind: 'knob',
    id: 'tempo',
    x: 120,
    y: 332,
    min: 40,
    max: 240,
    default: 110,
    curve: 'exp',
    format: 'whole',
    size: 32,
  },
  { ...name, id: 'tempo_name', text: 'tempo', x: 120, y: 359 },
  { kind: 'jack', id: 'gate', dir: 'out', x: 168, y: 336, gate: true },
  { ...name, id: 'gate_name', text: 'gate', x: 168, y: 359 },
  { kind: 'jack', id: 'velocity', dir: 'out', x: 210, y: 336 },
  { ...name, id: 'velocity_name', text: 'vel', x: 210, y: 359 },
];

/**
 * Sixteen steps for one drum voice: each hits or rests, and hits as hard as its
 * knob says. A column of ants walks below, one lit as its step plays.
 */
export const march: ModuleSpec = withParts(parts)({
  name: 'March',
  creator: 'Organic Ambiance',
  description: 'A 16 step drum sequencer for one voice, with a velocity for every step.',
  label: 'march',
  category: 'Sources',
  tags: ['sequencer', 'drum', 'gate', 'velocity'],
  hp: 16,
  color: 'coal',
  finish: 'gilt',
  controls: [...picture, ...stepping, ...patching],
  nodes: [
    { id: 'count', type: 'sequencer', params: { length: 16 } },
    ...blocks.map((block): ModuleSpec['nodes'][number] => ({
      id: `block${block}`,
      type: 'steps',
      params: { from: (block - 1) * 4 + 1 },
    })),
    // The lamp of the step that plays is 1 and the others 0, so each level let
    // through by its lamp, all added up, is the level of that step.
    ...steps.map(({ step }): ModuleSpec['nodes'][number] => ({
      id: `pass${step}`,
      type: 'gain',
      params: { gain: 0 },
    })),
    { id: 'held', type: 'sampleHold' },
  ],
  wires: [
    ['clock', 'count.clock'],
    ['reset', 'count.reset'],
    ['tempo', 'count.tempo'],
    ...blocks.flatMap((block): ModuleSpec['wires'] => [
      ['count.position', `block${block}.position`],
      ['count.gate', `block${block}.pulse`],
      [`block${block}.gate`, 'gate'],
      [`block${block}.gate`, 'held.trigger'],
    ]),
    ...steps.flatMap(({ step, block, own, ant }): ModuleSpec['wires'] => [
      [`hit${step}`, `${block}.on${own}`],
      [`${block}.lamp${own}`, `step${step}`],
      [`${block}.lamp${own}`, `ant${ant}`],
      [`${block}.lamp${own}`, `pass${step}.in`],
      [`level${step}`, `pass${step}.gain`],
      [`pass${step}.out`, 'held.in'],
    ]),
    ['held.out', 'velocity'],
  ],
});
