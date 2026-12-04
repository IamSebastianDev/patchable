import { bind } from '@grainular/forms';
import { combined, derived, type Grain } from '@grainular/grains';
import { $each, html, on, type ComponentFragment } from '@grainular/nord';
import { moduleHeights } from '@patchable/spec';
import { Search, SlidersHorizontal, X } from 'lucide';
import { Icon } from '../../shared/icon.component.js';
import { checkedWhen } from '../../shared/checked-when.directive.js';
import type { ModuleFilterItem } from './module-filter-item.js';
import { noFilters } from './module-filter-values.js';
import { hasModuleFilters } from './has-module-filters.js';
import type { ModuleFiltersModel } from './create-module-filters.js';
import { hpRange } from './hp-range.js';
import { rangeLimit } from './range-limit.directive.js';
import './module-filters.css';

type Props = {
  readonly items: Grain<readonly ModuleFilterItem[]>;
  readonly filters: ModuleFiltersModel;
  readonly id?: string;
  readonly action?: ComponentFragment | undefined;
  readonly views?: ComponentFragment;
  readonly autofocus?: boolean;
};

type ChipOptions = {
  readonly filters: ModuleFiltersModel;
  readonly key: 'categories' | 'heights';
  readonly name: string;
};

const chipFor =
  ({ filters, key, name }: ChipOptions) =>
  (value: string, label = value) =>
    html`
      <label
        ><input
          class="sr-only"
          type="checkbox"
          name="${name}"
          value="${value}"
          data-part="catalog-${name}"
          ${checkedWhen(derived(filters.value, (all) => all[key].includes(value)))}
          ${on('change', () => {
            const selected = filters.value()[key];
            filters.controls[key].set(
              selected.includes(value)
                ? selected.filter((item) => item !== value)
                : [...selected, value],
            );
          })}
        />${label}</label
      >
    `;

/** One filter form for Studio's live shelf and the site's static list and grid. */
export const ModuleFilters = ({ items, filters, ...options }: Props) => {
  const { id = crypto.randomUUID(), action, views, autofocus = false } = options;
  const { controls } = filters;
  const categoryNames = derived(items, (all) =>
    [...new Set(all.map(({ category }) => category))].toSorted(),
  );
  const creators = derived(items, (all) =>
    [...new Set(all.map(({ creator }) => creator))].toSorted(),
  );
  const widths = derived(items, (all) => ({
    from: 1,
    to: Math.max(...all.map(({ hp }) => hp), 1),
  }));
  const { from: fromHp, to: toHp } = hpRange({ filters, widths });
  const track = derived(combined([widths, fromHp, toHp]), ([bounds, lower, upper]) => {
    const span = bounds.to - bounds.from || 1;
    return `--hp-from: ${((lower - bounds.from) / span) * 100}%; --hp-to: ${((upper - bounds.from) / span) * 100}%`;
  });
  const active = derived(
    filters.value,
    ({ creator, hpFrom, hpTo, categories, heights }) =>
      [creator, hpFrom !== null || hpTo !== null, categories.length, heights.length].filter(Boolean)
        .length,
  );
  const popover = `${id}-popover`;
  const categoryChip = chipFor({ filters, key: 'categories', name: 'category' });
  const heightChip = chipFor({ filters, key: 'heights', name: 'height' });

  return html`
    <div class="module-filter-search-row">
      ${views ?? ''}
      <form
        class="module-filters"
        id="${id}"
        ${on('reset', () => filters.set(noFilters))}
        ${on('submit', (event) => event.preventDefault())}
      >
        <label class="module-filter-search">
          <span class="sr-only">Search modules</span>${Icon({ src: Search, size: 16 })}
          <input
            type="search"
            class="input"
            name="q"
            placeholder="Search…"
            autofocus="${autofocus}"
            data-part="catalog-search"
            ${controls.query.bind()}
          />
        </label>
        <button
          type="button"
          class="module-filter-toggle"
          popovertarget="${popover}"
          data-part="catalog-filters-toggle"
          data-active="${derived(active, (count) => count > 0)}"
        >
          ${Icon({ src: SlidersHorizontal, size: 16 })} Filters
          <span class="module-filter-count" hidden="${derived(active, (count) => count === 0)}"
            >${active}</span
          >
        </button>
        <div class="module-filter-popover" id="${popover}" popover data-part="catalog-filters">
          <div class="module-filter-heading">
            <strong>Filters</strong>
            <button
              type="button"
              title="Close filters"
              popovertarget="${popover}"
              popovertargetaction="hide"
              data-part="close-filters"
            >
              ${Icon({ src: X, size: 16 })}
            </button>
          </div>
          <label class="module-filter-creator"
            >Creator
            <select class="select" name="creator" ${controls.creator.bind()}>
              <option value="">All creators</option>
              ${$each(creators).$as((creator) => html`<option value="${creator}">${creator}</option>`)}
            </select>
          </label>
          <fieldset class="module-hp-range">
            <legend>Width (HP)</legend>
            <div class="module-hp-labels">
              <label for="${id}-hp-from">From ${fromHp}</label
              ><label for="${id}-hp-to">To ${toHp}</label>
            </div>
            <div class="module-hp-track" style="${track}">
              <input
                id="${id}-hp-from"
                type="range"
                name="hpFrom"
                step="1"
                min="${derived(widths, ({ from }) => from)}"
                max="${derived(widths, ({ to }) => to)}"
                value="${derived(widths, ({ from }) => from)}"
                data-part="catalog-hp-from"
                ${rangeLimit({ limit: toHp, clamp: Math.min })}
                ${bind(fromHp)}
              />
              <input
                id="${id}-hp-to"
                type="range"
                name="hpTo"
                step="1"
                min="${derived(widths, ({ from }) => from)}"
                max="${derived(widths, ({ to }) => to)}"
                value="${derived(widths, ({ to }) => to)}"
                data-part="catalog-hp-to"
                ${rangeLimit({ limit: fromHp, clamp: Math.max })}
                ${bind(toHp)}
              />
            </div>
          </fieldset>
          <fieldset class="module-filter-chips">
            <legend>Height</legend>
            ${moduleHeights.map((height) => heightChip(height, height.toUpperCase()))}
          </fieldset>
          <fieldset class="module-filter-chips">
            <legend>Category</legend>
            ${$each(categoryNames).$as((category) => categoryChip(category))}
          </fieldset>
          <button
            type="reset"
            class="catalog-clear"
            hidden="${derived(filters.value, (values) => !hasModuleFilters(values))}"
          >
            Clear filters
          </button>
        </div>
      </form>
      ${action ?? ''}
    </div>
  `;
};
