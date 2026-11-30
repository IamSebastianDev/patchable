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
 * The picture is one band from edge to edge, cut into a triangle per step, point
 * up and point down in turn. Its corners lie alternately on its upper and lower
 * edge, and both edges rise and fall together.
 */
const corners = Array.from({ length: 18 }, (_, index) => {
  const x = (index * 240) / 17;
  const middle = 252 - 14 * Math.sin((x / 240) * 2 * Math.PI);

  return { x, y: middle + (index % 2 ? 34 : -34) };
});

/** A path through corners, one after the other. */
const through = (points: typeof corners) =>
  points.map(({ x, y }, index) => `${index ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

const faces = Array.from({ length: 16 }, (_, index) => {
  const own = corners.slice(index, index + 3);

  return {
    step: index + 1,
    d: `${through(own)} Z`,
    // The middle of the triangle, where its light sits.
    x: Math.round(own.reduce((sum, { x }) => sum + x, 0) / 3),
    y: Math.round(own.reduce((sum, { y }) => sum + y, 0) / 3),
  };
});

/** Round the band, and then from corner to corner across it. */
const edges = [
  `${through([
    ...corners.filter((_, index) => index % 2 === 0),
    ...corners.filter((_, index) => index % 2 === 1).toReversed(),
  ])} Z`,
  through(corners),
].join(' ');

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

const picture: Control[] = faces
  .flatMap(({ step, d, x, y }): Control[] => [
    { kind: 'line', id: `face${step}`, x: 0, y: 0, d, width: 0, filled: true },
    { kind: 'led', id: `light${step}`, x, y, size: 22, color: 'moss', behind: `face${step}` },
  ])
  .concat({ kind: 'line', id: 'band', x: 0, y: 0, d: edges, width: 1.2 });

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
 * knob says. A faceted band runs below, lit a triangle at a time as it plays.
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
    // What the band glows with where it is not playing.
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
    ...steps.flatMap(({ step, block, own }): ModuleSpec['wires'] => [
      [`hit${step}`, `${block}.on${own}`],
      [`${block}.lamp${own}`, `step${step}`],
      [`${block}.lamp${own}`, `light${step}`],
      ['rest.out', `light${step}`],
      [`${block}.lamp${own}`, `pass${step}.in`],
      [`level${step}`, `pass${step}.gain`],
      [`pass${step}.out`, 'held.in'],
    ]),
    ['held.out', 'velocity'],
  ],
});
