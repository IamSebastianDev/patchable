import { derived, grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import type { Selection } from '@patchable/editor';
import { layoutModel } from '../../layout/layout-model.js';
import { placeOf } from '../../layout/place-of.js';
import { ContextMenu } from '../../menu/context-menu.component.js';
import type { Menu } from '../../menu/menu.js';
import type { WorkshopProps } from '../workshop-props.js';
import { canvasMenu } from './canvas-menu.js';
import { partMenu } from './part-menu.js';
import { pointOnCanvas } from './point-on-canvas.js';

/**
 * The right click menu of the stage: `ask` answers the click, and `Menu` is where
 * what it asked for shows.
 */
export const stageMenu = ({ editor, bench }: Pick<WorkshopProps, 'editor' | 'bench'>) => {
  const { model, side, chosen, select } = editor;
  const menu = grain<Menu | undefined>(undefined);

  /** The control or node under the pointer, if there is one. */
  const itemAt = (target: Element): Selection | undefined => {
    const { handle, chip } =
      target.closest<HTMLElement>('[data-handle], [data-chip]')?.dataset ?? {};
    const { controls, nodes } = model();

    return handle === undefined
      ? nodes().find(({ id }) => id() === chip)
      : controls().find(({ id }) => id() === handle);
  };

  const ask = (event: MouseEvent) => {
    const { target, currentTarget, clientX: x, clientY: y } = event;
    if (!(target instanceof Element && currentTarget instanceof HTMLElement)) return;
    const canvas = currentTarget.querySelector<HTMLElement>(
      side() === 'front' ? '[data-module]' : '[data-board]',
    )!;
    event.preventDefault();

    const item = itemAt(target);
    // What is clicked is what is meant: one outside the choice replaces it.
    if (item && !chosen().includes(item)) select(item);

    const places = placeOf(layoutModel(model()));
    const offered = item
      ? partMenu({ editor, placeOf: places })
      : canvasMenu({ editor, bench, placeOf: places, at: pointOnCanvas(canvas, event) });

    // A press still held has its release taken by the menu, not by what is under it.
    const held = event instanceof PointerEvent && event.buttons;
    menu.set({ ...offered, x, y, pointerId: held ? event.pointerId : undefined });
  };

  const Shown = () => html`
    ${$each(derived(menu, (open) => (open ? [open] : []))).$as((open) =>
      // Only its own closing counts: another may have been asked for meanwhile.
      ContextMenu({
        ...open,
        close: () => {
          if (menu() === open) menu.set(undefined);
        },
      }),
    )}
  `;

  return { ask, Menu: Shown };
};
