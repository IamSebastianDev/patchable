import type { Grain } from '@grainular/grains';

/**
 * A grain that only tells of a value when it differs from the last. For what is
 * read every frame, where writing the same thing again still costs.
 */
export const distinct = <T>(source: Grain<T>): Grain<T> =>
  Object.assign(() => source(), {
    subscribe: (notify: (value: T) => void) => {
      let last = source();

      return source.subscribe((next) => {
        if (Object.is(next, last)) return;
        last = next;
        notify(next);
      });
    },
  });
