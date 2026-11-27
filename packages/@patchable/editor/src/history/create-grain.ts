import type { WritableGrain } from '@grainular/grains';

/** Makes the grains of a model: plain ones, or ones whose changes can be undone. */
export type CreateGrain = <T>(start: T) => WritableGrain<T>;
