import type { ModuleIndexItem } from '../module-index';
import type { ModuleFilterValues } from './module-filter-values';

/** A group with nothing picked lets everything through; every search term has to be found. */
export const matchModules = ({ query, categories, heights, creator }: ModuleFilterValues) => {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

  return (item: ModuleIndexItem) =>
    (!categories.length || categories.includes(item.category)) &&
    (!heights.length || heights.includes(item.height)) &&
    (!creator || item.creator === creator) &&
    terms.every((term) => item.searchable.includes(term));
};
