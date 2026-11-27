import { derived, type Grain } from '@grainular/grains';
import type { Point } from './point.js';

/** `left` and `top` for something placed at a point. */
export const positionStyle = (at: Grain<Point>) =>
  derived(at, ({ x, y }) => `left: ${x}px; top: ${y}px`);
