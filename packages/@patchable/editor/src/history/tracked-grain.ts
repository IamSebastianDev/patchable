import { grain, type WritableGrain } from '@grainular/grains';
import type { Change } from './change.js';

/**
 * Makes grains that report every write as its reverse. Whatever writes to one,
 * a bound input, a drag or an action, is recorded without knowing it.
 */
export const trackedGrain =
  (record: (change: Change) => void) =>
  <T>(start: T): WritableGrain<T> => {
    const source = grain(start);

    const set = (next: T) => {
      const previous = source();
      if (Object.is(previous, next)) return;

      // Reversing goes through `set` too, so it records its own way back.
      record({
        target: source,
        reverse: () => set(previous),
        differs: () => !Object.is(source(), previous),
      });
      source.set(next);
    };

    return Object.assign(() => source(), {
      set,
      update: (change: (current: T) => T) => set(change(source())),
      subscribe: source.subscribe,
    });
  };
