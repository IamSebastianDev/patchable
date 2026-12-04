import { mounted } from '@grainular/nord';
import type { ModuleFiltersModel } from '@patchable/ui';
import { filterSearch } from './filter-search';

const hp = (value: string | null) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
};

/** Restores the shared filter state once, then replaces the address as it changes. */
export const syncFiltersWithAddress = (filters: ModuleFiltersModel) =>
  mounted(() => {
    const params = new URLSearchParams(location.search);
    filters.set({
      query: params.get('q') ?? '',
      creator: params.get('creator') ?? '',
      categories: params.getAll('category'),
      heights: params.getAll('height'),
      hpFrom: hp(params.get('hpFrom')),
      hpTo: hp(params.get('hpTo')),
    });

    return filters.value.subscribe((values) => {
      const address = `${location.pathname}${filterSearch(values)}${location.hash}`;
      history.replaceState(history.state, '', address);
    });
  });
