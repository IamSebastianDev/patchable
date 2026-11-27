import type { WritableGrain } from '@grainular/grains';
import { curves } from './curves.js';

type Options = {
  readonly value: WritableGrain<number>;
  readonly min: number;
  readonly max: number;
  readonly curve?: keyof typeof curves | undefined;
};

/**
 * Binds a value to its range, and offers the ways a knob moves it. Everything
 * works in positions, so a turn feels even whatever the curve is.
 */
export const createTurning = ({ value, min, max, curve = 'linear' }: Options) => {
  const { toValue, toPosition } = curves[curve];
  const range = { min, max };

  const positionOf = (current: number) => toPosition(range, current);

  const moveTo = (position: number) => {
    const clamped = Math.min(1, Math.max(0, position));
    value.set(toValue(range, clamped));
  };

  return {
    positionOf,
    position: () => positionOf(value()),
    moveTo,
    moveBy: (delta: number) => moveTo(positionOf(value()) + delta),
  };
};

export type Turning = ReturnType<typeof createTurning>;
