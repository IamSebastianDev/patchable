import { derived, grain, type Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import type { ModuleSpec } from '@patchable/spec';
import { ModulePreview } from './module-preview.component.js';
import './catalog.css';

type Item = { readonly spec: ModuleSpec };

type CatalogProps<T> = {
  readonly builtin: Grain<readonly T[]>;
  readonly custom: Grain<readonly T[]>;
  readonly onPick: (item: T) => void;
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
export const Catalog = <T extends Item>({ builtin, custom, onPick }: CatalogProps<T>) => {
  const shelf = grain<'builtin' | 'custom'>(custom().length > 0 ? 'custom' : 'builtin');
  const items = { builtin, custom };

  // The button lies over the preview, which has buttons of its own.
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
            <button
              type="button"
              data-switch="${name}"
              data-selected="${derived(shelf, (current) => current === name)}"
              ${on('click', () => shelf.set(name))}
            >
              ${title}
            </button>
          `,
        )}
      </div>
      ${shelves.map(shelved)}
    </div>
  `;
};
