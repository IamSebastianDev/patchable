import { moveControl, moveNode, type Editor, type Selection } from '@patchable/editor';
import type { ModuleSpec } from '@patchable/spec';
import { layoutBoard } from '../board/layout-board.js';
import { layoutControls } from '../layout/layout-controls.js';
import type { Point } from '../layout/point.js';

/** Where each kind of part is, and the edit that puts it somewhere else. */
const places = {
  control: {
    at: (spec: ModuleSpec, id: string) => layoutControls(spec).get(id),
    move: moveControl,
  },
  node: {
    at: (spec: ModuleSpec, id: string) =>
      layoutBoard(spec).chips.find(({ node }) => node.id === id),
    move: moveNode,
  },
};

type Options = {
  readonly editor: Editor;
  readonly selection: Selection;
  readonly by: Point;
};

/** Moves the selected control or node by a few pixels. */
export const nudge = ({ editor: { bench, draft }, selection: { part, id }, by }: Options) => {
  const { at, move } = places[part];
  const from = at(bench.shown().spec, id);

  if (from) draft.edit(move({ id, x: from.x + by.x, y: from.y + by.y }));
};
