import { grain, readonly, type WritableGrain } from '@grainular/grains';
import type { Selection } from './selection.js';

/**
 * What is put out of sight while designing. Like the grid it is a way of looking:
 * it is not part of the module, and not something to undo.
 */
export const createVisibility = (chosen: WritableGrain<readonly Selection[]>) => {
  const hidden = grain<ReadonlySet<Selection>>(new Set());

  /** What goes out of sight is let go of, so that nothing is moved unseen. */
  const hide = (items: readonly Selection[]) => {
    hidden.update((all) => new Set([...all, ...items]));
    chosen.update((all) => all.filter((item) => !items.includes(item)));
  };

  const show = (items: readonly Selection[]) =>
    hidden.update((all) => new Set([...all].filter((item) => !items.includes(item))));

  return { hidden: readonly(hidden), hide, show };
};
