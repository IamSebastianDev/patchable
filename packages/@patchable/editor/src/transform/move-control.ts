import { toHalf } from './to-half.js';
import { updateControl } from './update-control.js';

type Options = {
  readonly id: string;
  readonly x: number;
  readonly y: number;
};

/**
 * Places a control by hand, overriding the automatic layout. On half pixels,
 * which that layout itself uses, so one can line up exactly with the other.
 */
export const moveControl = ({ id, x, y }: Options) =>
  updateControl({
    id,
    change: (control) => ({ ...control, x: toHalf(x), y: toHalf(y) }),
  });
