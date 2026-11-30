import type { Point } from '../layout/point.js';

/** How far below its ends a cable hangs: further the further apart they are. */
export const sagOf = (a: Point, b: Point) => 30 + Math.abs(b.x - a.x) * 0.3;
