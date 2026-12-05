import type { Selection } from '../editor/selection.js';
import type { GroupModel } from '../model/group-model.js';
import { blocksOf } from './blocks-of.js';
import { reorder } from './reorder.js';

/** What has a row of its own among the layers: a part, a node, or a group. */
export type Layer = Selection | GroupModel;

type Options<T> = {
  readonly list: readonly T[];
  readonly moved: Layer;
  readonly target: Layer;
};

const isGroup = (layer: Layer): layer is GroupModel => !('id' in layer);

/** A whole group moves among the layers, never into another. */
const moveGroup = <T extends Selection>({ list, moved, target }: Options<T>) => {
  const blocks = blocksOf(list);
  const holding = (layer: Layer) =>
    blocks.find((block) => block.some((item) => item === layer || item.group() === layer))!;

  return reorder(blocks, holding(moved), holding(target)).flat();
};

/** Put on a group, something joins it and goes on top of it. */
type Joining<T> = Options<T> & { readonly target: GroupModel };

const intoGroup = <T extends Selection>({ list, moved, target }: Joining<T>) => {
  const item = list.find((other) => other === moved)!;
  const rest = list.filter((other) => other !== item);
  const top = rest.findLastIndex((other) => other.group() === target);
  item.group.set(target);

  return blocksOf(rest.toSpliced(top + 1, 0, item)).flat();
};

/** Put on a part, something takes its place, in its group or out of any. */
const ontoPart = <T extends Selection>({ list, moved, target }: Options<T>) => {
  const item = list.find((other) => other === moved)!;
  const other = list.find((each) => each === target)!;
  item.group.set(other.group());

  return blocksOf(reorder(list, item, other)).flat();
};

/** The list after one layer was dragged onto another. */
export const moveLayer = <T extends Selection>(options: Options<T>) => {
  const { moved, target } = options;
  if (moved === target) return [...options.list];
  if (isGroup(moved)) return moveGroup(options);

  return isGroup(target) ? intoGroup({ ...options, target }) : ontoPart(options);
};
