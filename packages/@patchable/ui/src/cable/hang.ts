import type { Point } from '../layout/point.js';

/** A hanging cable between two points. Both ends droop, further the longer it is. */
export const hang = (a: Point, b: Point) => {
  const sag = 30 + Math.abs(b.x - a.x) * 0.3;

  return `M ${a.x} ${a.y} C ${a.x} ${a.y + sag}, ${b.x} ${b.y + sag}, ${b.x} ${b.y}`;
};
