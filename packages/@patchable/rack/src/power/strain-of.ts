import { TRIP_AT } from '@patchable/spec';

type Options = {
  readonly load: number;
  readonly capacity: number;
};

/**
 * How badly a supply is browning out: 0 up to its capacity, growing to 1 where it
 * trips.
 */
export const strainOf = ({ load, capacity }: Options) =>
  Math.min(1, Math.max(0, (load / capacity - 1) / (TRIP_AT - 1)));
