import { combined, derived, grain, type WritableGrain } from '@grainular/grains';
import { readData } from '@grainular/aurora/runtime';
import { $each, html, mounted, on } from '@grainular/nord';
import { moduleHeights, type ModuleHeight } from '@patchable/spec';
import { ModuleIndexSchema } from '../module-index';

const chipFor =
  <Value extends string>(filter: WritableGrain<Value[]>) =>
  (value: Value, label: string = value) =>
    html`
      <label>
        <input
          class="sr-only"
          type="checkbox"
          ${on('change', (event) => {
            const input = event.currentTarget;
            if (!(input instanceof HTMLInputElement)) return;

            filter.update((values) =>
              input.checked ? [...values, value] : values.filter((item) => item !== value),
            );
          })}
        />
        ${label}
      </label>
    `;

const revealCurrentModule = mounted((results) => {
  const frame = requestAnimationFrame(() => {
    const current = results.querySelector('[data-current="true"]');
    if (!current) return;

    const row = current.getBoundingClientRect();
    const viewport = results.getBoundingClientRect();
    if (row.bottom <= viewport.bottom) return;

    results.scrollTop += row.bottom - viewport.bottom + row.height;
  });

  return () => cancelAnimationFrame(frame);
});

export default ({ base }: { base: string }) => {
  const { items, selected } = readData('moduleIndex', ModuleIndexSchema);
  const categories = [...new Set(items.map(({ category }) => category))].toSorted();
  const search = grain('');
  const category = grain<string[]>([]);
  const heights = grain<ModuleHeight[]>([]);
  const filters = combined([search, category, heights]);
  const active = derived(filters, ([query, kinds, sizes]) =>
    Boolean(query || kinds.length || sizes.length),
  );
  const matching = derived(filters, ([query, kinds, sizes]) => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

    return items.filter(
      (item) =>
        (!kinds.length || kinds.includes(item.category)) &&
        (!sizes.length || sizes.includes(item.height)) &&
        terms.every((term) => item.searchable.includes(term)),
    );
  });
  const groups = derived(matching, (matches) =>
    [...Map.groupBy(matches, (item) => item.category)].toSorted(([a], [b]) =>
      a.localeCompare(b, 'en'),
    ),
  );
  const resultCount = derived(matching, ({ length }) =>
    length === items.length ? `${length} modules` : `${length} of ${items.length}`,
  );
  const categoryChip = chipFor(category);
  const heightChip = chipFor(heights);
  const clearFilters = () => {
    search.set('');
    category.set([]);
    heights.set([]);
  };
  return html`
    <aside class="aurora-sidebar gallery-module-sidebar">
      <a class="aurora-brand" href="${base}" title="Patchable home">
        <span class="aurora-brand-mark"></span><span>Patchable</span>
      </a>
      <nav id="aurora-sidebar-navigation" class="aurora-sidebar-body">
        <form
          class="gallery-module-filters"
          ${on('submit', (event) => event.preventDefault())}
          ${on('reset', clearFilters)}
        >
          <div class="gallery-module-sidebar-heading">
            <a data-current="${selected === undefined}" href="${base}modules">All modules</a>
            <output>${resultCount}</output>
          </div>
          <label class="gallery-module-search">
            <span class="sr-only">Search modules</span>
            <input
              type="search"
              placeholder="Search modules…"
              ${on('input', (event) => {
                if (event.currentTarget instanceof HTMLInputElement)
                  search.set(event.currentTarget.value);
              })}
              ${on('keydown', (event) => {
                if (event.key !== 'Escape' || !(event.currentTarget instanceof HTMLInputElement))
                  return;

                event.currentTarget.value = '';
                search.set('');
              })}
            />
          </label>
          <div class="gallery-module-format-row">
            <fieldset>
              <legend class="sr-only">Filter by height</legend>
              ${moduleHeights.map((value) => heightChip(value, value.toUpperCase()))}
            </fieldset>
            <button type="reset" hidden="${derived(active, (value) => !value)}">
              Clear filters
            </button>
          </div>
          <fieldset>
            <legend class="sr-only">Filter by category</legend>
            ${categories.map((value) => categoryChip(value))}
          </fieldset>
        </form>
        <div class="gallery-module-results" ${revealCurrentModule}>
          <p
            class="gallery-module-empty"
            role="status"
            hidden="${derived(matching, (matches) => matches.length > 0)}"
          >
            No modules match your filters.
          </p>
          ${$each(groups).$as(
            ([name, modules]) => html`
              <section class="gallery-module-group">
                <h2>${name}</h2>
                <ul>
                  ${modules.map(
                    ({ slug, name: moduleName }) => html`
                      <li>
                        <a
                          class="aurora-navigation-link"
                          data-current="${slug === selected}"
                          href="${base}modules/${slug}"
                        >
                          ${moduleName}
                        </a>
                      </li>
                    `,
                  )}
                </ul>
              </section>
            `,
          )}
        </div>
      </nav>
    </aside>
  `;
};
