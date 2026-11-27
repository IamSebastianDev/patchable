import type { Place } from './case-size.js';

/**
 * The power supplies a rack can have: how many mA each gives, how many modules
 * it has headers for, and how wide it is. The first comes with a new rack.
 * There are more headers than the capacity can feed, so power runs out first.
 */
export const supplies = {
  small: { capacity: 200, headers: 12, hp: 8 },
  medium: { capacity: 500, headers: 24, hp: 12 },
  large: { capacity: 1200, headers: 48, hp: 16 },
} as const;

export type SupplySize = keyof typeof supplies;

/** The supply in a rack, and where in the case it sits. */
export type Supply = {
  readonly size: SupplySize;
  readonly at: Place;
};

/** How far over its capacity a supply holds before it cuts out. */
export const TRIP_AT = 1.3;
