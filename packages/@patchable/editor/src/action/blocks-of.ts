import type { Selection } from '../editor/selection.js';

/**
 * A list as it is stacked in layers: each group together, where its topmost
 * member is, and everything else on its own.
 */
export const blocksOf = <T extends Selection>(list: readonly T[]) =>
  list.flatMap((item, index): T[][] => {
    const group = item.group();
    if (!group) return [[item]];

    const topmost = list.findLastIndex((other) => other.group() === group) === index;

    return topmost ? [list.filter((other) => other.group() === group)] : [];
  });
