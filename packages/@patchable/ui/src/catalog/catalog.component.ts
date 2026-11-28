import { bind } from '@grainular/forms';
import { combined, derived, grain, type Grain, type WritableGrain } from '@grainular/grains';
import { $each, $if, html, on, type ComponentFragment } from '@grainular/nord';
import { moduleHeights, type ModuleHeight, type ModuleSpec } from '@patchable/spec';
import { Search, Trash2 } from 'lucide';
import { DEFAULT_HP } from '../layout/panel-size.js';
import { checkedWhen } from '../shared/checked-when.directive.js';
import { Icon } from '../shared/icon.component.js';
import { ModulePreview } from './module-preview.component.js';
import './catalog.css';

type Item = {
  readonly spec: ModuleSpec;
  readonly id?: string;
};

type CatalogProps<T> = {
  readonly builtin: Grain<readonly T[]>;
  readonly custom: Grain<readonly T[]>;
  readonly onPick: (item: T) => void;
  readonly onRemove?: ((item: T) => void) | undefined;
  readonly initialHeight?: ModuleHeight | undefined;
  readonly action?: ComponentFragment;
};

const views = [
  ['name', 'Name'],
  ['category', 'Category'],
  ['custom', 'Yours'],
] as const;

type View = (typeof views)[number][0];

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
const categoryOf = (spec: ModuleSpec) => spec.category || 'Uncategorized';
const categoryNames = (items: readonly Item[]) =>
  [...new Set(items.map(({ spec }) => categoryOf(spec)))].toSorted(collator.compare);

const chipFor =
  (filter: WritableGrain<string>) =>
  (value: string, label = value) =>
    html`
      <label>
        <input
          class="sr-only"
          type="checkbox"
          value="${value}"
          ${checkedWhen(derived(filter, (current) => current === value))}
          ${on('change', () => filter.set(filter() === value ? '' : value))}
        />
        ${label}
      </label>
    `;

/** Modules to choose from, as their panels look, searchable across both collections. */
export const Catalog = <T extends Item>(props: CatalogProps<T>) => {
  const { builtin, custom, onPick, onRemove, initialHeight, action } = props;
  const view = grain<View>('name');
  const search = grain('');
  const category = grain('');
  const height = grain<string>(initialHeight ?? '');
  const group = crypto.randomUUID();
  const all = derived(combined([builtin, custom]), ([built, yours]) => [...built, ...yours]);
  const categories = derived(all, categoryNames);
  const ordered = derived(combined([all, custom, view]), ([items, saved, selected]) =>
    (selected === 'custom' ? saved : items).toSorted((a, b) =>
      collator.compare(a.spec.name, b.spec.name),
    ),
  );
  const matching = derived(
    combined([ordered, search, category, height]),
    ([items, query, kind, size]) => {
      const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
      return items.filter(({ spec }) => {
        const { name, label, description, height: moduleHeight } = spec;
        const moduleCategory = categoryOf(spec);
        const text = [name, label, description, moduleCategory].join(' ').toLocaleLowerCase();
        return (
          terms.every((term) => text.includes(term)) &&
          (!kind || moduleCategory === kind) &&
          (!size || (moduleHeight ?? '3u') === size)
        );
      });
    },
  );
  const groups = derived(matching, categoryNames);
  const filtered = derived(combined([search, category, height]), ([query, kind, size]) =>
    Boolean(query || kind || size),
  );
  const status = derived(
    combined([matching, view, filtered, custom]),
    ([{ length: count }, selected, active, saved]) => {
      if (count) return `${count} ${count === 1 ? 'module' : 'modules'}`;
      if (selected === 'custom' && !saved.length && !active)
        return 'Nothing saved yet. Save a module in the workshop.';
      return 'No modules match your search or filters.';
    },
  );
  const clearFilters = () => {
    search.set('');
    category.set('');
    height.set('');
  };

  const categoryChip = chipFor(category);
  const heightChip = chipFor(height);
  const remover = (item: T) =>
    onRemove && item.id !== undefined
      ? html`<button
          type="button"
          class="catalog-remove"
          title="Delete ${item.spec.name}"
          data-delete="${item.spec.name}"
          ${on('click', () => onRemove(item))}
        >
          ${Icon({ src: Trash2, size: 16 })}
        </button>`
      : '';

  const card = (item: T) => html`
    <figure class="catalog-card">
      <div class="catalog-panel">${ModulePreview({ spec: item.spec })}</div>
      <figcaption class="catalog-details">
        <button
          type="button"
          class="catalog-pick"
          data-pick="${item.spec.name}"
          ${on('click', () => onPick(item))}
        >
          ${item.spec.name}
        </button>
        <p class="catalog-description">${item.spec.description ?? ''}</p>
        <div class="catalog-meta">
          <span
            >${item.spec.hp ?? DEFAULT_HP} HP · ${(item.spec.height ?? '3u').toUpperCase()}</span
          >
          ${remover(item)}
        </div>
      </figcaption>
    </figure>
  `;
  const cards = (items: Grain<T[]>) => html`
    <div class="catalog-shelf">${$each(items).$as(card)}</div>
  `;
  const categorySection = (name: string) => html`
    <section data-category="${name}">
      <h3 class="catalog-heading">${name}</h3>
      ${cards(derived(matching, (items) => items.filter(({ spec }) => categoryOf(spec) === name)))}
    </section>
  `;

  return html`
    <div class="catalog">
      <div class="catalog-toolbar">
        <div class="catalog-search-row">
          <label class="catalog-search">
            <span class="sr-only">Search modules</span>
            ${Icon({ src: Search, size: 16 })}
            <input
              type="search"
              class="input"
              placeholder="Search modules…"
              autofocus
              data-part="catalog-search"
              ${bind(search)}
            />
          </label>
          ${action ?? ''}
        </div>
        <fieldset class="catalog-switch">
          <legend class="sr-only">Catalog view</legend>
          ${views.map(
            ([name, title]) =>
              html`<label>
                <input
                  class="sr-only"
                  type="radio"
                  name="${group}"
                  data-switch="${name}"
                  ${checkedWhen(derived(view, (current) => current === name))}
                  ${on('change', () => view.set(name))}
                />${title}
              </label>`,
          )}
        </fieldset>
        <div class="catalog-filters">
          <fieldset class="catalog-chips" data-part="catalog-height">
            <legend class="sr-only">Filter by height</legend>
            ${moduleHeights.map((size) => heightChip(size, size.toUpperCase()))}
          </fieldset>
          <fieldset class="catalog-chips" data-part="catalog-category">
            <legend class="sr-only">Filter by category</legend>
            ${$each(categories).$as((name) => categoryChip(name))}
          </fieldset>
        </div>
        <div class="catalog-status">
          <p role="status">${status}</p>
          <button
            type="button"
            class="catalog-clear"
            hidden="${derived(filtered, (active) => !active)}"
            ${on('click', clearFilters)}
          >
            Clear filters
          </button>
        </div>
      </div>
      <div class="catalog-results">
        ${$if(derived(view, (current) => current === 'category'))
          .$then(() => html`${$each(groups).$as(categorySection)}`)
          .$else(() => cards(matching))}
      </div>
    </div>
  `;
};
