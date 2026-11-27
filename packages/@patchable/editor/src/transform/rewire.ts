import type { ModuleSpec, Wire } from '@patchable/spec';

type Options = {
  readonly remove?: Wire | undefined;
  readonly add?: Wire | undefined;
};

const same =
  ([from, to]: Wire) =>
  ([a, b]: Wire) =>
    a === from && b === to;

/**
 * Takes a wire out, puts one in, or both at once, which is what moving a wire
 * is. Adding one that is already there does nothing.
 */
export const rewire =
  ({ remove, add }: Options) =>
  (spec: ModuleSpec) => {
    const kept = remove ? spec.wires.filter((wire) => !same(remove)(wire)) : spec.wires;
    const wires = add && !kept.some(same(add)) ? [...kept, add] : kept;

    return { ...spec, wires };
  };
