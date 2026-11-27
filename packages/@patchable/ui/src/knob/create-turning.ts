import type { Grain, WritableGrain } from '@grainular/grains';
import { curves } from './curves.js';

export type Range = {
  readonly min: number;
  readonly max: number;
  readonly curve?: keyof typeof curves | undefined;
};

type Options = {
  readonly value: WritableGrain<number>;
  /** A grain, as the range of a module being designed can change under a knob. */
  readonly range: Grain<Range>;
};

/**
 * Binds a value to its range, and offers the ways a knob moves it. Everything
 * works in positions, so a turn feels even whatever the curve is.
 */
export const createTurning = ({ value, range }: Options) => {
  const positionOf = (current: number) => {
    const { curve = 'linear', ...bounds } = range();
    return curves[curve].toPosition(bounds, current);
  };

  const moveTo = (position: number) => {
    const { curve = 'linear', ...bounds } = range();
    const clamped = Math.min(1, Math.max(0, position));
    value.set(curves[curve].toValue(bounds, clamped));
  };

  return {
    positionOf,
    position: () => positionOf(value()),
    moveTo,
    moveBy: (delta: number) => moveTo(positionOf(value()) + delta),
  };
};

export type Turning = ReturnType<typeof createTurning>;
