import { controlSizes } from '../layout/control-sizes.js';

type Placed = {
  readonly x: number;
  readonly y: number;
  readonly size?: number | undefined;
  /** How tall, where it is not square. */
  readonly height?: number | undefined;
  readonly turn?: number | undefined;
  readonly blend?: string | undefined;
};

/** An emptied field holds nothing a number can be made of, hence `||`. */
export const decalStyle = ({ x, y, size, height, turn, blend }: Placed) => {
  const side = size || controlSizes.decal;
  const place = `left: ${x}px; top: ${y}px; width: ${side}px; height: ${height || side}px`;

  return `${place}; rotate: ${turn || 0}deg; mix-blend-mode: ${blend || 'normal'}`;
};
