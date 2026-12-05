import { combined, derived, grain, type Grain } from '@grainular/grains';
import { $each, $if, html, on, type ComponentFragment } from '@grainular/nord';
import type { ModuleHeight, ModuleSpec } from '@patchable/spec';
import { Trash2 } from 'lucide';
import { DEFAULT_HP } from '../layout/panel-size.js';
import { checkedWhen } from '../shared/checked-when.directive.js';
import { Icon } from '../shared/icon.component.js';
import { ModulePreview } from './module-preview.component.js';
import { TileSizePicker } from './tile-size-picker.component.js';
import { ModuleFilters } from './filters/module-filters.component.js';
import { moduleFilterItem } from './filters/module-filter-item.js';
import { matchModules } from './filters/match-modules.js';
import { hasModuleFilters } from './filters/has-module-filters.js';
import { noFilters } from './filters/module-filter-values.js';
import { createModuleFilters } from './filters/create-module-filters.js';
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
  /** Draws the panel of a card, where not as small as usual. */
  readonly preview?: (spec: ModuleSpec) => ComponentFragment;
  /** Whether a card is the one being looked at. */
  readonly selected?: (item: T) => Grain<boolean>;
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

/** Modules to choose from, as their panels look, searchable across both collections. */
export const Catalog = <T extends Item>(props: CatalogProps<T>) => {
  const { builtin, custom, onPick, onRemove, initialHeight, action, selected: isShown } = props;
  const { preview = (spec: ModuleSpec) => ModulePreview({ spec }) } = props;
  const view = grain<View>('name');
  const filters = createModuleFilters({
    ...noFilters,
    heights: initialHeight ? [initialHeight] : [],
  });
  const group = crypto.randomUUID();
  const all = derived(combined([builtin, custom]), ([built, yours]) => [...built, ...yours]);
  const indexed = derived(all, (items) => items.map(({ spec }) => moduleFilterItem(spec)));
  const ordered = derived(combined([all, custom, view]), ([items, saved, selected]) =>
    (selected === 'custom' ? saved : items).toSorted((a, b) =>
      collator.compare(a.spec.name, b.spec.name),
    ),
  );
  const matching = derived(combined([ordered, filters.value]), ([items, values]) => {
    const match = matchModules(values);
    return items.filter(({ spec }) => match(moduleFilterItem(spec)));
  });
  const groups = derived(matching, categoryNames);
  const filtered = derived(filters.value, hasModuleFilters);
  const emptyMessage = derived(
    combined([matching, view, filtered, custom]),
    ([items, selected, active, saved]) => {
      if (items.length) return '';
      if (selected === 'custom' && !saved.length && !active)
        return 'Nothing saved yet. Save a module in the workshop.';
      return 'No modules match your search or filters.';
    },
  );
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
    <figure class="catalog-card" data-selected="${isShown?.(item) ?? false}">
      <div class="catalog-panel">${preview(item.spec)}</div>
      <figcaption class="catalog-details">
        <div>
          <button
            type="button"
            class="catalog-pick"
            data-pick="${item.spec.name}"
            ${on('click', () => onPick(item))}
          >
            ${item.spec.name}
          </button>
          <p class="text-muted text-xs">${item.spec.creator}</p>
        </div>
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
  // Items are wrapped anew each time the chain is read, which every keystroke
  // does. The spec inside stays the same, so cards that still match are kept.
  const cards = (items: Grain<T[]>) => html`
    <div class="catalog-shelf">
      ${$each(items)
        .$withKey(({ spec }) => spec)
        .$as(card)}
    </div>
  `;
  const categorySection = (name: string) => html`
    <section data-category="${name}">
      <h3 class="catalog-heading">${name}</h3>
      ${cards(derived(matching, (items) => items.filter(({ spec }) => categoryOf(spec) === name)))}
    </section>
  `;

  const viewPicker = html` <fieldset>
    <legend class="sr-only">Catalog view</legend>
    <div class="catalog-switch">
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
    </div>
  </fieldset>`;

  return html`
    <div class="catalog">
      <div class="catalog-toolbar">
        ${ModuleFilters({ items: indexed, filters, action, views: html`${viewPicker}${TileSizePicker()}`, autofocus: true })}
      </div>
      <div class="catalog-results">
        <p
          class="text-muted text-xs"
          role="status"
          hidden="${derived(emptyMessage, (message) => !message)}"
        >
          ${emptyMessage}
        </p>
        ${$if(derived(view, (current) => current === 'category'))
          .$then(() => html`${$each(groups).$as(categorySection)}`)
          .$else(() => cards(matching))}
      </div>
    </div>
  `;
};
