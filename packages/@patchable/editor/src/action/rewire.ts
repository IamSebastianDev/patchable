import type { ModuleModel, WireModel } from '../model/module-model.js';

type Change = {
  readonly remove?: WireModel | undefined;
  readonly add?: WireModel | undefined;
};

const same =
  ({ from, to }: WireModel) =>
  (wire: WireModel) =>
    wire.from === from && wire.to === to;

/**
 * Takes a wire out, puts one in, or both at once, which is what moving a wire
 * is. Adding one that is already there does nothing.
 */
export const rewire = ({ wires }: ModuleModel, { remove, add }: Change) =>
  wires.update((all) => {
    const kept = remove ? all.filter((wire) => wire !== remove) : all;

    return add && !kept.some(same(add)) ? [...kept, add] : kept;
  });
