import type { Point } from '../layout/point.js';
import { sagOf } from './sag-of.js';

const STILL: Point = { x: 0, y: 0 };

/**
 * A hanging cable between two points. Both ends droop, and the whole droop can
 * be off to the side of where it comes to rest, while the cable swings.
 */
export const hang = (a: Point, b: Point, off: Point = STILL) => {
  const sag = sagOf(a, b) + off.y;

  return `M ${a.x} ${a.y} C ${a.x + off.x} ${a.y + sag}, ${b.x + off.x} ${b.y + sag}, ${b.x} ${b.y}`;
};
