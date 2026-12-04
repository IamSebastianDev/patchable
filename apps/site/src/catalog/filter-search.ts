import type { ModuleFilterValues } from '@patchable/ui';

/** The query string of a filtered overview, empty when nothing is filtered. */
export const filterSearch = (filters: ModuleFilterValues) => {
  const { query, categories, heights, creator, hpFrom, hpTo } = filters;
  const params = new URLSearchParams([
    ...(query ? [['q', query]] : []),
    ...(creator ? [['creator', creator]] : []),
    ...categories.map((category) => ['category', category]),
    ...heights.map((height) => ['height', height]),
    ...(hpFrom === null ? [] : [['hpFrom', String(hpFrom)]]),
    ...(hpTo === null ? [] : [['hpTo', String(hpTo)]]),
  ]);

  return params.size ? `?${params}` : '';
};
