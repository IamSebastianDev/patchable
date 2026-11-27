import type { Grain, Subscriber } from '@grainular/grains';

/**
 * A grain that only speaks up when its value really changes. For parts of the
 * view that are costly to redraw, or lose focus when they are.
 */
export const distinct = <T>(source: Grain<T>): Grain<T> =>
  Object.assign(() => source(), {
    subscribe: (subscriber: Subscriber<T>) => {
      let last = source();

      return source.subscribe((next) => {
        if (Object.is(next, last)) return;

        last = next;
        subscriber(next);
      });
    },
  });
