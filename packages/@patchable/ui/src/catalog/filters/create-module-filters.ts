import { form } from '@grainular/forms';
import { noFilters, type ModuleFilterValues } from './module-filter-values.js';

/** Each catalog owns a form; snapshots are shared with matching and URL handling. */
export const createModuleFilters = (initial: ModuleFilterValues = noFilters) => form(initial);

export type ModuleFiltersModel = ReturnType<typeof createModuleFilters>;
