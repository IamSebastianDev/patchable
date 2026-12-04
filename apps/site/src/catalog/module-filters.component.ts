import { derived, grain } from '@grainular/grains';
import { readData } from '@grainular/aurora/runtime';
import { html } from '@grainular/nord';
import { ModuleFilters, TileSizePicker, createModuleFilters } from '@patchable/ui';
import { ModuleIndexSchema } from '../module-index';
import { applyFilterRules } from './apply-filter-rules.directive';
import { filterRules } from './filter-rules';
import { syncFiltersWithAddress } from './sync-filters-with-address.directive';

/** The sidebar and shelf share Studio's controls and matching rules. */
export default () => {
  const { items } = readData('moduleIndex', ModuleIndexSchema);
  const filters = createModuleFilters();
  const rules = derived(filters.value, (values) => filterRules(items, values));

  return html`
    <div class="site-module-filters" ${applyFilterRules(rules)} ${syncFiltersWithAddress(filters)}>
      ${ModuleFilters({ id: 'module-filters', items: grain(items), filters, action: TileSizePicker() })}
    </div>
  `;
};
