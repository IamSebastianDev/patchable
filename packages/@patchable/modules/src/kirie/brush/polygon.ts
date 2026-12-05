import { fixed } from './fixed.js';
import type { Point } from './point.js';

/** A closed shape through the points. */
export const polygon = (points: readonly Point[]) =>
  `M${points.map(([x, y]) => `${fixed(x)} ${fixed(y)}`).join('L')}Z`;
