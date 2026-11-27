import type { Grain } from '@grainular/grains';

/**
 * What `make` makes of a grain's value, made again only when the value is
 * another one. Unlike `derived`, asking twice does the work once.
 */
export const remember = <T, R>(source: Grain<T>, make: (value: T) => R) => {
  let last: { readonly from: T; readonly made: R } | undefined;

  return () => {
    const from = source();
    if (!last || last.from !== from) last = { from, made: make(from) };

    return last.made;
  };
};
