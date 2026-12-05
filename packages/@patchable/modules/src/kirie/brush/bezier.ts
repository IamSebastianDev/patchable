import type { Point } from './point.js';

export type Bend = {
  readonly from: Point;
  readonly pull: Point;
  readonly draw: Point;
  readonly to: Point;
};

/** A cubic curve, as SVG has it, to be walked along. */
export const bezier =
  ({ from, pull, draw, to }: Bend) =>
  (t: number): Point => {
    const rest = 1 - t;
    const at = (axis: 0 | 1) =>
      rest ** 3 * from[axis] +
      3 * rest ** 2 * t * pull[axis] +
      3 * rest * t ** 2 * draw[axis] +
      t ** 3 * to[axis];

    return [at(0), at(1)];
  };
