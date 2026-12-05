import type { Point } from './point.js';
import { polygon } from './polygon.js';
import type { Scatter } from './scatter.js';

type Ground = {
  readonly scatter: Scatter;
  /** How high up the panel its top runs at each place across. */
  readonly top: (x: number) => number;
  /** How far the cut wanders from that, either way. */
  readonly rough: number;
  /** How far apart the cuts are. */
  readonly step?: number;
};

/** The dark ground the jacks stand in: ragged along its top, off the panel elsewhere. */
export const ground = ({ scatter, top, rough, step = 6 }: Ground) => {
  const edge = Array.from({ length: Math.floor(127 / step) + 1 }, (_, index): Point => {
    const x = -3 + index * step;
    return [x, top(x) + scatter(-rough, rough)];
  });

  return polygon([...edge, [124, 383], [-3, 383]]);
};
