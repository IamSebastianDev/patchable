import { derived, type Grain } from '@grainular/grains';
import { $each, createDirective, html } from '@grainular/nord';
import type { MenuItem, MenuView } from '@patchable/spec';
import './menu-view.component.css';

type Choose = (item: string, value: string) => void;

/**
 * Keeps a select to an item that may change under it: its options only when they
 * do, so that an open list is left alone. A pick lets go of the keyboard again,
 * which may be there to play.
 */
const offers = (item: Grain<MenuItem>, choose: Choose) =>
  createDirective<HTMLSelectElement>((select) => {
    let listed = '';
    const show = ({ options, value }: MenuItem) => {
      const next = JSON.stringify(options);
      if (next !== listed) {
        listed = next;
        select.replaceChildren(...options.map((option) => new Option(option.label, option.value)));
      }
      select.value = value;
    };
    const pick = () => {
      choose(item().id, select.value);
      select.blur();
    };

    show(item());
    const follow = item.subscribe(show);
    select.addEventListener('change', pick);

    return () => {
      follow();
      select.removeEventListener('change', pick);
    };
  });

/** A line for each thing there is to pick: its name, and a native list. */
export const MenuDrawing = (view: Grain<MenuView>, choose: Choose) => {
  const line = (id: string) => {
    const item = derived(view, ({ items }) => items.find((found) => found.id === id)!);

    return html`
      <label class="screen-line">
        <span>${derived(item, ({ label }) => label)}</span>
        <select data-menu="${id}" ${offers(item, choose)}></select>
      </label>
    `;
  };
  // Which lines there are, by what names them.
  const ids = derived(view, ({ items }) => items.map(({ id }) => id));

  return html`<div class="screen-menu">${$each(ids).$as(line)}</div>`;
};
