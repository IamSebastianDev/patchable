import { controlSizes } from '../layout/control-sizes.js';
import type { Point } from '../layout/point.js';

type Lettered = Point & {
  readonly size?: number | undefined;
  readonly turn?: number | undefined;
};

/** An emptied field holds nothing a number can be made of, hence `||`. */
export const labelStyle = ({ x, y, size, turn }: Lettered) => {
  const height = size || controlSizes.label;

  return `left: ${x}px; top: ${y}px; font-size: ${height}px; rotate: ${turn || 0}deg`;
};
