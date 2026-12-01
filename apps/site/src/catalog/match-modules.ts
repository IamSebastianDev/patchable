import type { ModuleIndexItem } from '../module-index';

export type ModuleFilterValues = {
  query: string;
  categories: string[];
  heights: string[];
};

/** A group with nothing picked lets everything through; every search term has to be found. */
export const matchModules = ({ query, categories, heights }: ModuleFilterValues) => {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

  return ({ category, height, searchable }: ModuleIndexItem) =>
    (!categories.length || categories.includes(category)) &&
    (!heights.length || heights.includes(height)) &&
    terms.every((term) => searchable.includes(term));
};
