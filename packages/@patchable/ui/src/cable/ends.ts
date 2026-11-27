import type { Point } from '../layout/point.js';

/** The two points a cable hangs between. */
export type Ends = {
  readonly a: Point;
  readonly b: Point;
};
