import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';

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
    // The hexagon that lights as it plays: both rows go by the same eight.
    hexagon: (index % 8) + 1,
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

/*
 * The picture is a snake of hexagons from edge to edge, up and down in turn, each
 * sharing a side with the one before it and the one after. The first and the last
 * are halves, cut by the edges of the panel.
 */

/** From a hexagon's middle to its side corners, and to its flat top. */
const REACH = 240 / 10.5;
const HALF = (Math.sqrt(3) / 2) * REACH;

/** The corners of a hexagon from its middle, clockwise from the top left. */
const corners = [
  [-REACH / 2, -HALF],
  [REACH / 2, -HALF],
  [REACH, 0],
  [REACH / 2, HALF],
  [-REACH / 2, HALF],
  [-REACH, 0],
] as const;

/** Of the halves at the ends, only what is on the panel: from the cut round to it again. */
const halves = {
  first: [[0, -HALF], corners[1], corners[2], corners[3], [0, HALF]],
  last: [[0, HALF], corners[4], corners[5], corners[0], [0, -HALF]],
} as const;

const through = (points: readonly (readonly [number, number])[], x: number, y: number) =>
  points
    .map(([dx, dy], index) => `${index ? 'L' : 'M'} ${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`)
    .join(' ');

const hexagons = Array.from({ length: 8 }, (_, index) => {
  const x = index * 1.5 * REACH;
  const y = 253 + (index % 2 ? HALF : -HALF) / 2;
  const whole = { outline: `${through(corners, x, y)} Z`, light: x };
  // A half is lit from within it, and its outline stays open along the cut.
  const ends: Record<number, typeof whole> = {
    0: { outline: through(halves.first, x, y), light: x + REACH / 3 },
    7: { outline: through(halves.last, x, y), light: x - REACH / 3 },
  };
  const { outline, light } = ends[index] ?? whole;

  return { hexagon: index + 1, outline, x: Math.round(light), y: Math.round(y) };
});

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
  {
    kind: 'line',
    id: 'snake',
    x: 0,
    y: 0,
    d: hexagons.map(({ outline }) => `${outline} Z`).join(' '),
    width: 0,
    filled: true,
  },
  ...hexagons.map(({ hexagon, x, y }): Control => ({
    kind: 'led',
    id: `light${hexagon}`,
    x,
    y,
    size: 11,
    color: 'moss',
    behind: 'snake',
  })),
  {
    kind: 'line',
    id: 'scales',
    x: 0,
    y: 0,
    d: hexagons.map(({ outline }) => outline).join(' '),
    width: 1.2,
  },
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
 * knob says. A snake of hexagons runs below, lit one at a time as it plays.
 */
export const march: ModuleSpec = withParts(parts)({
  id: 'Organic Ambiance:March',
  name: 'March',
  manual: `## Getting started

Patch **Gate** to a drum trigger and turn on the steps you want to play. Each step’s knob sets its velocity.

Use **Tempo** or patch an external **Clock**. **Velocity** carries the last hit’s level for a voice that accepts it, and **Reset** restarts the pattern.`,
  creator: 'Organic Ambiance',
  description: 'A 16 step drum sequencer for one voice, with a velocity for every step.',
  label: 'march',
  category: 'Sequencers',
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
    // What the snake glows with where it is not playing.
    { id: 'rest', type: 'constantSource', params: { offset: 0.25 } },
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
    ...steps.flatMap(({ step, block, own, hexagon }): ModuleSpec['wires'] => [
      [`hit${step}`, `${block}.on${own}`],
      [`${block}.lamp${own}`, `step${step}`],
      [`${block}.lamp${own}`, `light${hexagon}`],
      [`${block}.lamp${own}`, `pass${step}.in`],
      [`level${step}`, `pass${step}.gain`],
      [`pass${step}.out`, 'held.in'],
    ]),
    ...hexagons.map(({ hexagon }): [string, string] => ['rest.out', `light${hexagon}`]),
    ['held.out', 'velocity'],
  ],
});
