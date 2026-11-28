import { derived, grain, type Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import type { ModuleSpec } from '@patchable/spec';
import { Trash2 } from 'lucide';
import { checkedWhen } from '../shared/checked-when.directive.js';
import { Icon } from '../shared/icon.component.js';
import { ModulePreview } from './module-preview.component.js';
import './catalog.css';

type Item = {
  readonly spec: ModuleSpec;
  /** Only yours are kept under one. */
  readonly id?: string;
};

type CatalogProps<T> = {
  readonly builtin: Grain<readonly T[]>;
  readonly custom: Grain<readonly T[]>;
  readonly onPick: (item: T) => void;
  /** Offers to delete those of yours. */
  readonly onRemove?: ((item: T) => void) | undefined;
};

const shelves = [
  ['custom', 'Yours'],
  ['builtin', 'Built in'],
] as const;

const none = () =>
  html`<p class="text-muted text-xs">Nothing saved yet. Save a module in the workshop.</p>`;

/**
 * Modules to choose from, each shown as it looks, on two shelves. Yours come
 * first once there are any.
 */
export const Catalog = <T extends Item>(props: CatalogProps<T>) => {
  const { builtin, custom, onPick, onRemove } = props;
  const shelf = grain<'builtin' | 'custom'>(custom().length > 0 ? 'custom' : 'builtin');
  const items = { builtin, custom };
  const group = crypto.randomUUID();

  // The button lies over the preview, which has buttons of its own.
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
      ${ModulePreview({ spec: item.spec })}
      <figcaption>${item.spec.name}</figcaption>
      <button
        type="button"
        title="${item.spec.name}"
        data-pick="${item.spec.name}"
        ${on('click', () => onPick(item))}
      ></button>
      ${remover(item)}
    </figure>
  `;
  const shelved = ([name]: (typeof shelves)[number]) => html`
    <div
      class="catalog-shelf"
      data-shelf="${name}"
      hidden="${derived(shelf, (on_) => on_ !== name)}"
    >
      ${$each(derived(items[name], (all) => [...all]))
        .$as(card)
        .$empty(none)}
    </div>
  `;

  return html`
    <div class="catalog grid gap-3">
      <div class="catalog-switch">
        ${shelves.map(
          ([name, title]) => html`
            <label>
              <input
                class="sr-only"
                type="radio"
                name="${group}"
                data-switch="${name}"
                ${checkedWhen(derived(shelf, (current) => current === name))}
                ${on('click', () => shelf.set(name))}
              />
              ${title}
            </label>
          `,
        )}
      </div>
      ${shelves.map(shelved)}
    </div>
  `;
};
