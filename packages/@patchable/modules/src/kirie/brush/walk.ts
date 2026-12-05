import type { Point } from './point.js';

/** Points along a curve, which is given from 0 at its start to 1 at its end. */
export const walk = (curve: (t: number) => Point, steps: number) =>
  Array.from({ length: steps + 1 }, (_, step) => curve(step / steps));
