import type { ModuleFilterValues } from './module-filter-values';

/** The query string of a filtered overview, empty when nothing is filtered. */
export const filterSearch = ({ query, categories, heights, creator }: ModuleFilterValues) => {
  const params = new URLSearchParams([
    ...(query ? [['q', query]] : []),
    ...(creator ? [['creator', creator]] : []),
    ...categories.map((category) => ['category', category]),
    ...heights.map((height) => ['height', height]),
  ]);

  return params.size ? `?${params}` : '';
};
