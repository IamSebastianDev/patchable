import type { LabelStyle } from '@patchable/spec';
import type { Point } from '../layout/point.js';
import { labelSize } from './label-size.js';

type Lettered = Point & {
  readonly size?: number | undefined;
  readonly turn?: number | undefined;
  readonly look?: LabelStyle | undefined;
};

/** An emptied field holds nothing a number can be made of, hence `||`. */
export const labelStyle = ({ x, y, size, turn, look }: Lettered) => {
  const height = size || labelSize(look);

  return `left: ${x}px; top: ${y}px; font-size: ${height}px; rotate: ${turn || 0}deg`;
};
