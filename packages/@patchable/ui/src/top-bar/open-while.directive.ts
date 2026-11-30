import type { Grain } from '@grainular/grains';
import { createDirective } from '@grainular/nord';

/**
 * Opens a popover while a grain says so. Only a change counts, so one closed by
 * hand stays closed: a derived grain says the same again whenever its source
 * changes in some other way.
 */
export const openWhile = (open: Grain<boolean>) =>
  createDirective<HTMLElement>((box) => {
    let said = false;
    const follow = (next: boolean) => {
      if (next === said || !box.isConnected) return;

      said = next;
      box.togglePopover(next);
    };

    // A directive runs before the element is in the page, where it cannot be shown.
    queueMicrotask(() => follow(open()));

    return open.subscribe(follow);
  });
