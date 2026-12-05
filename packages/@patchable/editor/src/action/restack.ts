import type { Selection } from '../editor/selection.js';
import { blocksOf } from './blocks-of.js';

export type End = 'front' | 'back';

/** Those that move go to one end, in the order they were in. */
const toEnd = <T>(list: readonly T[], moves: (item: T) => boolean, end: End) => {
  const moved = list.filter(moves);
  const rest = list.filter((item) => !moves(item));

  return end === 'front' ? [...rest, ...moved] : [...moved, ...rest];
};

type Options<T> = {
  readonly list: readonly T[];
  readonly chosen: ReadonlySet<Selection>;
  readonly end: End;
};

/**
 * Brings what is chosen to the front or sends it to the back. A group chosen
 * whole moves among the layers; part of one moves within it.
 */
export const restack = <T extends Selection>({ list, chosen, end }: Options<T>) => {
  const isChosen = (item: T) => chosen.has(item);
  const blocks = blocksOf(list).map((block) =>
    block.every(isChosen) ? block : toEnd(block, isChosen, end),
  );

  return toEnd(blocks, (block) => block.every(isChosen), end).flat();
};
