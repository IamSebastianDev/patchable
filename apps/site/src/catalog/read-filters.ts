import type { ModuleFilterValues } from './module-filter-values';

/** Reads the filter form; its field names are also the parameters of the address. */
export const readFilters = (form: HTMLFormElement): ModuleFilterValues => {
  const data = new FormData(form);
  const all = (name: string) => data.getAll(name).filter((value) => typeof value === 'string');
  const [query = ''] = all('q');
  const [creator = ''] = all('creator');

  return { query, categories: all('category'), heights: all('height'), creator };
};
