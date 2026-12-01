import { derived, grain } from '@grainular/grains';
import { readData } from '@grainular/aurora/runtime';
import { html, on } from '@grainular/nord';
import { moduleHeights } from '@patchable/spec';
import { ModuleIndexSchema } from '../module-index';
import { applyFilterRules } from './apply-filter-rules.directive';
import { countLabel } from './count-label';
import { filterRules } from './filter-rules';
import { type ModuleFilterValues, matchModules } from './match-modules';

const nothing: ModuleFilterValues = { query: '', categories: [], heights: [] };

const chipFor =
  (name: string) =>
  (value: string, label = value) =>
    html`
      <label>
        <input class="sr-only" type="checkbox" name="${name}" value="${value}" />
        ${label}
      </label>
    `;

const readFilters = (form: HTMLFormElement): ModuleFilterValues => {
  const data = new FormData(form);

  const query = data.get('query');

  return {
    query: typeof query === 'string' ? query : '',
    categories: data.getAll('category').map(String),
    heights: data.getAll('height').map(String),
  };
};

/** The one live part of the catalog: the list and the grid only answer to its rules. */
export default ({ base }: { base: string }) => {
  const { items, selected } = readData('moduleIndex', ModuleIndexSchema);
  const categories = [...new Set(items.map(({ category }) => category))].toSorted();
  const filters = grain(nothing);
  const count = derived(filters, (values) =>
    countLabel(items.filter(matchModules(values)).length, items.length),
  );
  const rules = derived(filters, (values) => filterRules(items, values));
  const idle = derived(filters, (values) => values === nothing);
  const categoryChip = chipFor('category');
  const heightChip = chipFor('height');

  const read = ({ currentTarget }: Event) => {
    if (!(currentTarget instanceof HTMLFormElement)) return;

    const values = readFilters(currentTarget);
    const empty = !values.query && !values.categories.length && !values.heights.length;
    filters.set(empty ? nothing : values);
  };

  // The id lets a reset button in the prerendered grid clear this form natively.
  return html`
    <form
      id="module-filters"
      class="site-module-filters"
      ${applyFilterRules(rules)}
      ${on('input', read)}
      ${on('reset', () => filters.set(nothing))}
      ${on('submit', (event) => event.preventDefault())}
    >
      <div class="site-module-sidebar-heading">
        <a data-current="${selected === undefined}" href="${base}modules">All modules</a>
        <output>${count}</output>
      </div>
      <label class="site-module-search">
        <span class="sr-only">Search modules</span>
        <input type="search" name="query" placeholder="Search modules…" />
      </label>
      <div class="site-module-format-row">
        <fieldset>
          <legend class="sr-only">Filter by height</legend>
          ${moduleHeights.map((value) => heightChip(value, value.toUpperCase()))}
        </fieldset>
        <button type="reset" hidden="${idle}">Clear filters</button>
      </div>
      <fieldset>
        <legend class="sr-only">Filter by category</legend>
        ${categories.map((value) => categoryChip(value))}
      </fieldset>
    </form>
  `;
};
