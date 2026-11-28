import type { EndModel, WireModel } from '@patchable/editor';

/**
 * The wires that have to do with what is pointed at: that wire, or all those on
 * that end. None while nothing is, or while it has none.
 */
export const litWires = (at: EndModel | WireModel | undefined, wires: readonly WireModel[]) =>
  wires.filter((wire) => wire === at || wire.from === at || wire.to === at);
