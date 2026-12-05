import type { Point } from '../brush/point.js';
import { rounded } from '../brush/rounded.js';

type Box = {
  readonly id: string;
  readonly corners: readonly Point[];
  readonly radius?: number;
};

/** A box of vermilion, its corners softened. */
export const kirieBox = ({ id, corners, radius = 5 }: Box) =>
  ({
    kind: 'line',
    id,
    x: 0,
    y: 0,
    d: rounded(corners, radius),
    width: 0,
    filled: true,
    color: 'vermilion',
  }) as const;
