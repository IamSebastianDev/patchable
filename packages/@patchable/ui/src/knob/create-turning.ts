import type { Grain, WritableGrain } from '@grainular/grains';
import { curves } from './curves.js';

export type Range = {
  readonly min: number;
  readonly max: number;
  readonly curve?: keyof typeof curves | undefined;
  /** Whether it stands on whole numbers only. */
  readonly whole?: boolean | undefined;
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

  // Where it was last turned to. A value in whole steps stands still while small
  // moves add up to the next one, so they are not to be read back from it.
  let turned: { readonly value: number; readonly position: number } | undefined;
  const position = () => (turned?.value === value() ? turned.position : positionOf(value()));

  const moveTo = (to: number) => {
    const { curve = 'linear', whole, ...bounds } = range();
    const clamped = Math.min(1, Math.max(0, to));
    const exact = curves[curve].toValue(bounds, clamped);
    const next = whole ? Math.round(exact) : exact;

    turned = { value: next, position: clamped };
    value.set(next);
  };

  const moveBy = (delta: number) => moveTo(position() + delta);

  /** One press of an arrow, which in whole steps is at least one of them. */
  const step = (delta: number) => {
    const { min, max, whole } = range();
    if (!whole) return moveBy(delta);

    value.set(Math.min(max, Math.max(min, Math.round(value()) + Math.sign(delta))));
  };

  return { positionOf, position: () => positionOf(value()), moveTo, moveBy, step };
};

export type Turning = ReturnType<typeof createTurning>;
