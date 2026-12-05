import type { Point } from './point.js';
import { polygon } from './polygon.js';

type Stroke = {
  readonly points: readonly Point[];
  readonly width: number;
  /** How much of the width is left at each place along it. */
  readonly press?: (t: number) => number;
};

const swell = (t: number) => Math.sin(Math.PI * t) ** 0.6;

/** The outline of a stroke that swells and tapers, as a brush leaves it. */
export const stroke = ({ points, width, press = swell }: Stroke) => {
  const side = (sign: number) =>
    points.map(([x, y], index): Point => {
      const [fromX, fromY] = points[Math.max(0, index - 1)]!;
      const [toX, toY] = points[Math.min(points.length - 1, index + 1)]!;
      const length = Math.hypot(toX - fromX, toY - fromY) || 1;
      const half = ((width * press(index / (points.length - 1))) / 2) * sign;

      return [x - ((toY - fromY) / length) * half, y + ((toX - fromX) / length) * half];
    });

  return polygon([...side(1), ...side(-1).toReversed()]);
};
