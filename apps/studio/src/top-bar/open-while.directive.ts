import type { Grain } from '@grainular/grains';
import { mounted } from '@grainular/nord';

/** Opens a popover while a grain says so, and closes it once it says otherwise. */
export const openWhile = (open: Grain<boolean>) =>
  mounted<HTMLElement>((box) => {
    box.togglePopover(open());

    return open.subscribe((next) => {
      if (box.isConnected) box.togglePopover(next);
    });
  });
