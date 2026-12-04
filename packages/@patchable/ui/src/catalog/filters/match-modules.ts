import type { ModuleFilterItem } from './module-filter-item.js';
import type { ModuleFilterValues } from './module-filter-values.js';

/** Groups accept any selected value; different filters and search terms combine. */
export const matchModules = (filters: ModuleFilterValues) => {
  const { query, categories, heights, creator, hpFrom, hpTo } = filters;
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

  return (item: ModuleFilterItem) =>
    (!categories.length || categories.includes(item.category)) &&
    (!heights.length || heights.includes(item.height)) &&
    (!creator || item.creator === creator) &&
    (hpFrom === null || item.hp >= hpFrom) &&
    (hpTo === null || item.hp <= hpTo) &&
    terms.every((term) => item.searchable.includes(term));
};
