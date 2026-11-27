import { DECAL_SIZE } from './decal-size.js';

type Placed = {
  readonly x: number;
  readonly y: number;
  readonly size?: number | undefined;
  readonly turn?: number | undefined;
};

/** An emptied field holds nothing a number can be made of, hence `||`. */
export const decalStyle = ({ x, y, size, turn }: Placed) => {
  const side = size || DECAL_SIZE;

  return `left: ${x}px; top: ${y}px; width: ${side}px; height: ${side}px; rotate: ${turn || 0}deg`;
};
