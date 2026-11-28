import type { TracesView } from '@patchable/spec';

const POINTS = 128;

const taken = (level: (turn: number) => number) =>
  Float32Array.from({ length: POINTS * 2 }, (_, index) => level(Math.floor(index / 2) / POINTS));

/** What a scope's display shows while there is nothing to watch, so that it reads as one. */
export const sampleTraces: TracesView = {
  kind: 'traces',
  points: POINTS,
  filled: POINTS,
  a: taken((turn) => 0.7 * Math.sin(turn * Math.PI * 4)),
  b: taken((turn) => ((turn * 4) % 1 < 0.5 ? 0.3 : -0.3)),
};
