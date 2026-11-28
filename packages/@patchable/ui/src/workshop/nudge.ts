import type { Editor } from '@patchable/editor';
import type { ModelLayout } from '../layout/layout-model.js';
import type { Point } from '../layout/point.js';
import { placeOf } from '../layout/place-of.js';
import { moveTo } from './move-to.js';

type Options = {
  readonly editor: Editor;
  readonly layout: ModelLayout;
  readonly by: Point;
};

/** Moves whatever is chosen, and not locked, by a few pixels. */
export const nudge = ({ editor: { chosen }, layout, by }: Options) =>
  chosen()
    .filter((item) => !item.locked())
    // Where they all are, before any of them moves.
    .map((item) => ({ item, at: placeOf(layout)(item) }))
    .forEach(({ item, at }) => moveTo(item, { x: at.x + by.x, y: at.y + by.y }));
