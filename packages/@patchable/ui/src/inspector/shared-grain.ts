import { combined, type Grain, type WritableGrain } from '@grainular/grains';

/**
 * Several grains as one: it reads what they all hold, or nothing where they
 * differ, and what is written to it is written to each.
 */
export const sharedGrain = <T>(grains: readonly WritableGrain<T | undefined>[]) => {
  const read = () => {
    const [first, ...others] = grains.map((each) => each());
    return others.every((value) => value === first) ? first : undefined;
  };
  const changes: Grain = combined([...grains]);
  const set = (value: T | undefined) => grains.forEach((each) => each.set(value));

  return Object.assign(read, {
    set,
    update: (change: (value: T | undefined) => T | undefined) => set(change(read())),
    subscribe: (notify: (value: T | undefined) => void) => changes.subscribe(() => notify(read())),
  });
};
