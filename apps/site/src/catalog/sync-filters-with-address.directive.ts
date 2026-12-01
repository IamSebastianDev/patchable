import type { WritableGrain } from '@grainular/grains';
import { mounted } from '@grainular/nord';
import { filterSearch } from './filter-search';
import type { ModuleFilterValues } from './module-filter-values';
import { readFilters } from './read-filters';

/**
 * Fills the form from the address once, then keeps the address in step with it,
 * so a filtered view survives going back and can be passed on. Values are set as
 * properties, which leaves the form's defaults empty for a native reset.
 */
export const syncFiltersWithAddress = (filters: WritableGrain<ModuleFilterValues>) =>
  mounted<HTMLFormElement>((form) => {
    const params = new URLSearchParams(location.search);

    for (const input of form.querySelectorAll('input')) {
      if (input.type === 'search') input.value = params.get('q') ?? '';
      else input.checked = params.getAll(input.name).includes(input.value);
    }
    for (const option of form.querySelectorAll('option')) {
      if (option.value === params.get('creator')) option.selected = true;
    }
    filters.set(readFilters(form));

    // Replaced rather than pushed: typing must not fill up the history.
    return filters.subscribe((values) => {
      const address = `${location.pathname}${filterSearch(values)}${location.hash}`;
      history.replaceState(history.state, '', address);
    });
  });
