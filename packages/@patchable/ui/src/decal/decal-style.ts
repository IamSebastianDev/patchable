import { controlSizes } from '../layout/control-sizes.js';

type Placed = {
  readonly x: number;
  readonly y: number;
  readonly size?: number | undefined;
  readonly turn?: number | undefined;
  readonly blend?: string | undefined;
};

/** An emptied field holds nothing a number can be made of, hence `||`. */
export const decalStyle = ({ x, y, size, turn, blend }: Placed) => {
  const side = size || controlSizes.decal;
  const place = `left: ${x}px; top: ${y}px; width: ${side}px; height: ${side}px`;

  return `${place}; rotate: ${turn || 0}deg; mix-blend-mode: ${blend || 'normal'}`;
};
