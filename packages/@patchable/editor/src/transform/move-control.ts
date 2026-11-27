import { updateControl } from './update-control.js';

type Options = {
  readonly id: string;
  readonly x: number;
  readonly y: number;
};

/** Places a control by hand, on whole pixels, overriding the automatic layout. */
export const moveControl = ({ id, x, y }: Options) =>
  updateControl({
    id,
    change: (control) => ({ ...control, x: Math.round(x), y: Math.round(y) }),
  });
