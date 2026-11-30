import type { Grain } from '@grainular/grains';
import { createDirective } from '@grainular/nord';

/** Opens a popover while a grain says so, and closes it once it says otherwise. */
export const openWhile = (open: Grain<boolean>) =>
  createDirective<HTMLElement>((box) => {
    // A directive runs before the element is in the page, where it cannot be shown.
    queueMicrotask(() => {
      if (box.isConnected) box.togglePopover(open());
    });

    return open.subscribe((next) => {
      if (box.isConnected) box.togglePopover(next);
    });
  });
