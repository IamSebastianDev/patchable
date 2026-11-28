import type { Point } from '../../layout/point.js';

/** How far a cable between two sockets of the rail swings out of its way. */
const REACH = 56;

/** Out to the right and back, where hanging would run it over the sockets between. */
export const bow = (a: Point, b: Point) =>
  `M ${a.x} ${a.y} C ${a.x + REACH} ${a.y}, ${b.x + REACH} ${b.y}, ${b.x} ${b.y}`;
