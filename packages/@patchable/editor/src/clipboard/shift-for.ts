import type { Point } from './place.js';

/** How far a copy steps aside from what it would otherwise hide. */
const STEP = 10;

type Options = {
  readonly points: readonly Point[];
  readonly standing: readonly Point[];
  /** Where it was asked for, if it was. */
  readonly at?: Point | undefined;
};

/**
 * How far to move what is pasted, all of it alike. Asked for somewhere, its top
 * left goes there. Otherwise it goes where it was, unless something is already
 * exactly there, and then a step further down and right until nothing is.
 */
export const shiftFor = ({ points, standing, at }: Options): Point => {
  if (at) {
    return {
      x: at.x - Math.min(...points.map(({ x }) => x)),
      y: at.y - Math.min(...points.map(({ y }) => y)),
    };
  }

  const hides = (by: number) =>
    points.some(({ x, y }) => standing.some((other) => other.x === x + by && other.y === y + by));
  const steps = Array.from({ length: standing.length + 1 }, (_, i) => i * STEP);
  const by = steps.find((candidate) => !hides(candidate))!;

  return { x: by, y: by };
};
