import { derived, type WritableGrain } from '@grainular/grains';
import { $each } from '@grainular/nord';
import { ContextMenu } from './context-menu.component.js';
import type { Menu } from './menu.js';

/**
 * Where a context menu shows: drawn while one is asked for, and gone once it is
 * closed. It is `$each` over the one menu or none, so that every request gets a
 * menu drawn for it.
 */
export const $contextMenu = (asked: WritableGrain<Menu | undefined>) =>
  $each(derived(asked, (menu) => (menu ? [menu] : []))).$as((menu) =>
    ContextMenu({
      ...menu,
      // Only its own closing counts: another may have been asked for meanwhile.
      close: () => {
        if (asked() === menu) asked.set(undefined);
      },
    }),
  );
