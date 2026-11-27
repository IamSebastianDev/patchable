import type { WritableGrain } from '@grainular/grains';
import type { ControlModel, Editor, NodeModel } from '@patchable/editor';
import type { Point } from '../layout/point.js';
import { REACH } from '../snap/reach.js';
import { snap, type Guides, type Lines } from '../snap/snap.js';
import type { Drag } from './movable.directive.js';
import { moveTo } from './move-to.js';

type Options = {
  readonly editor: Editor;
  readonly item: ControlModel | NodeModel;
  readonly at: () => Point;
  /** What there is to line up with, as things are when picked up. */
  readonly lines: () => { readonly x: Lines; readonly y: Lines };
  /** Keeps a point where the item is allowed to be. */
  readonly within: (point: Point) => Point;
  readonly guides: WritableGrain<Guides>;
  readonly onGrab: () => void;
};

/**
 * Moving something by hand writes its place as it goes, so everything that shows
 * it follows. Only letting go is a change to undo: from where it was picked up to
 * where it was put. A gesture that comes to nothing puts back what was there.
 */
export const createDragging = (options: Options) => {
  const { editor, item, at, lines, within, guides } = options;

  const pickUp = () => ({ own: { x: item.x(), y: item.y() }, from: at(), lines: lines() });
  let held: ReturnType<typeof pickUp> | undefined;

  const place = ({ by, scale, free }: Drag) => {
    const { from, lines: near } = held!;
    // A reach of nothing is how snapping is held off.
    const snapped = snap({ ...near, by, reach: free ? -1 : REACH / scale });

    moveTo(item, within({ x: from.x + snapped.by.x, y: from.y + snapped.by.y }));
    guides.set(snapped.guides);
  };

  const putBack = () => {
    item.x.set(held!.own.x);
    item.y.set(held!.own.y);
  };

  return {
    onGrab: () => {
      options.onGrab();
      held = pickUp();
    },
    onDrag: (drag: Drag) => editor.quietly(() => place(drag)),
    onDrop: (drag: Drag | undefined) => {
      // Back unrecorded first, so that the move that counts starts from there.
      editor.quietly(putBack);
      if (drag) place(drag);

      guides.set({});
      held = undefined;
    },
  };
};
