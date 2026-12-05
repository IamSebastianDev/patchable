import { curves } from './curves.js';

export type ControlRange = {
  readonly min: number;
  readonly max: number;
  readonly curve?: keyof typeof curves | undefined;
  /** Whether it stands on whole numbers only. */
  readonly whole?: boolean | undefined;
};

/** The value at a position from 0 to 1 of a range, by its curve, kept within it. */
export const valueAt = ({ curve = 'linear', whole, ...bounds }: ControlRange, position: number) => {
  const exact = curves[curve].toValue(bounds, Math.min(1, Math.max(0, position)));

  return whole ? Math.round(exact) : exact;
};
