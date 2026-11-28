import { derived, type Grain } from '@grainular/grains';
import { $each, createDirective, html } from '@grainular/nord';
import type { MenuItem, MenuView } from '@patchable/spec';
import './menu-view.component.css';

type Choose = (item: string, value: string) => void;
type Offer = (item: string, file: File) => void;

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

/** Lets a file be dragged over, which the browser would otherwise refuse. */
const allow = (event: Event) => event.preventDefault();

/** A file picked, or dropped on the screen, is offered to the item that takes one. */
const takes = (item: Grain<MenuItem>, offer: Offer) => {
  const give = (file: File | undefined) => {
    if (file) offer(item().id, file);
  };
  const drop = (event: Event) => {
    if (!(event instanceof DragEvent)) return;

    event.preventDefault();
    event.stopPropagation();
    give(event.dataTransfer?.files[0]);
  };

  return createDirective<HTMLInputElement>((input) => {
    const pick = () => {
      give(input.files?.[0]);
      // Emptied, so that the same file can be picked again.
      input.value = '';
    };

    const lifetime = new AbortController();
    const { signal } = lifetime;
    input.addEventListener('change', pick, { signal });
    // Only once it is in the page is there a screen around it.
    queueMicrotask(() => {
      const screen = input.closest('.screen-menu');
      screen?.addEventListener('dragover', allow, { signal });
      screen?.addEventListener('drop', drop, { signal });
    });

    return () => lifetime.abort();
  });
};

/** A line for each thing there is to pick: its name, and a native list. */
export const MenuDrawing = (
  view: Grain<MenuView>,
  { onChoose, onOffer }: { readonly onChoose: Choose; readonly onOffer: Offer },
) => {
  const line = (id: string) => {
    const item = derived(view, ({ items }) => items.find((found) => found.id === id)!);
    const { accept } = item();

    return html`
      <label class="screen-line">
        <span>${derived(item, ({ label }) => label)}</span>
        <select data-menu="${id}" ${offers(item, onChoose)}></select>
      </label>
      ${
        accept
          ? html`<label class="screen-load">
              Load a file
              <input
                class="sr-only"
                type="file"
                accept="${accept}"
                data-load="${id}"
                ${takes(item, onOffer)}
              />
            </label>`
          : ''
      }
    `;
  };
  // Which lines there are, by what names them.
  const ids = derived(view, ({ items }) => items.map(({ id }) => id));

  return html`<div class="screen-menu">${$each(ids).$as(line)}</div>`;
};
