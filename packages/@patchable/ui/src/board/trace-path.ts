import type { Point } from '../layout/point.js';

/** A trace leaving one point and arriving at another sideways. */
export const tracePath = (a: Point, b: Point) => {
  const reach = Math.max(24, Math.abs(b.x - a.x) / 2);

  return `M ${a.x} ${a.y} C ${a.x + reach} ${a.y}, ${b.x - reach} ${b.y}, ${b.x} ${b.y}`;
};
