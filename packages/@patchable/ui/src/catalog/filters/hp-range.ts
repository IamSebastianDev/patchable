import { combined, derived, type Grain } from '@grainular/grains';
import type { ModuleFiltersModel } from './create-module-filters.js';

type Options = {
  readonly filters: ModuleFiltersModel;
  readonly widths: Grain<{ readonly from: number; readonly to: number }>;
};

/** Numeric input values for bounds that follow the catalog while no filter is set. */
export const hpRange = ({ filters, widths }: Options) => {
  const range = derived(combined([filters.value, widths]), ([{ hpFrom, hpTo }, bounds]) => ({
    from: hpFrom ?? bounds.from,
    to: hpTo ?? bounds.to,
  }));

  const endpoint = (edge: 'from' | 'to') => {
    const value = derived(range, (current) => current[edge]);
    const set = (next: number) => {
      const key = edge === 'from' ? 'hpFrom' : 'hpTo';
      filters.controls[key].value.set(next === widths()[edge] ? null : next);
    };

    return Object.assign(() => value(), {
      subscribe: value.subscribe,
      set,
      update: (change: (current: number) => number) => set(change(value())),
    });
  };

  return { from: endpoint('from'), to: endpoint('to') };
};
