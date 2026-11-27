import type { Grain, WritableGrain } from '@grainular/grains';

/**
 * Gives a read-only grain a way to be written, for binding a form control to
 * state that is changed through an action. Reading and subscribing are those of
 * the source; writing goes wherever `set` sends it.
 */
export const writable = <T>(source: Grain<T>, set: (next: T) => void): WritableGrain<T> =>
  Object.assign(() => source(), {
    subscribe: source.subscribe,
    set,
    update: (run: (current: T) => T) => set(run(source())),
  });
