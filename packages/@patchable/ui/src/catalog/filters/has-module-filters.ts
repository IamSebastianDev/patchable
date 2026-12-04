import type { ModuleFilterValues } from './module-filter-values.js';

export const hasModuleFilters = (filters: ModuleFilterValues) => {
  const { query, categories, heights, creator, hpFrom, hpTo } = filters;
  return Boolean(
    query || categories.length || heights.length || creator || hpFrom !== null || hpTo !== null,
  );
};
