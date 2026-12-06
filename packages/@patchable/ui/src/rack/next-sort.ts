import type { PatchColumn, PatchSort } from './sort-patches.js';

/** A click on a column: ascending, then descending, then back to the arrival order. */
export const nextSort = (sort: PatchSort, column: PatchColumn): PatchSort => {
  if (sort?.column !== column) return { column, direction: 1 };

  return sort.direction === 1 ? { column, direction: -1 } : undefined;
};
