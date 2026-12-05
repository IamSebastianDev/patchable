import type { Point } from './point.js';

/** The place a way along from one point towards another. */
const toward = (from: Point, to: Point, by: number): Point => {
  const part = by / Math.hypot(to[0] - from[0], to[1] - from[1]);

  return [from[0] + (to[0] - from[0]) * part, from[1] + (to[1] - from[1]) * part];
};

const at = ([x, y]: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** A closed shape through the corners, each of them rounded off, inward or outward. */
export const rounded = (corners: readonly Point[], radius: number) =>
  `${corners
    .map((corner, index) => {
      const before = corners.at(index - 1)!;
      const after = corners[(index + 1) % corners.length]!;
      const start = at(toward(corner, before, radius));

      return `${index ? 'L' : 'M'}${start}Q${at(corner)} ${at(toward(corner, after, radius))}`;
    })
    .join('')}Z`;
