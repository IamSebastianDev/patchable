import type { WritableGrain } from '@grainular/grains';
import type { Editor, Selection } from '@patchable/editor';
import type { Point } from '../layout/point.js';
import { REACH } from '../snap/reach.js';
import { snap, type Guides, type Lines } from '../snap/snap.js';
import type { Drag } from './movable.directive.js';
import { moveTo } from './move-to.js';

type Options = {
  readonly editor: Editor;
  readonly item: Selection;
  readonly at: () => Point;
  /** Where something else on the same canvas is, to carry it along. */
  readonly placeOf: (other: Selection) => Point;
  /** What there is to line up with, as things are when picked up. */
  readonly lines: () => { readonly x: Lines; readonly y: Lines };
  /** Keeps a point where the item is allowed to be. */
  readonly within: (point: Point) => Point;
  readonly guides: WritableGrain<Guides>;
};

/**
 * Moving something by hand writes its place as it goes, so everything that shows
 * it follows. Only letting go is a change to undo: from where it was picked up to
 * where it was put. A gesture that comes to nothing puts back what was there.
 *
 * What is chosen with it comes along, but for what is locked. A press picks the
 * item with its group. With Shift, Cmd or Ctrl it only adds to what is chosen, or
 * takes out. A locked item can be picked, not carried.
 */
export const createDragging = (options: Options) => {
  const { editor, item, at, placeOf, lines, within, guides } = options;
  const { chosen, pick, togglePick } = editor;

  const standing = (other: Selection) => ({
    item: other,
    own: { x: other.x(), y: other.y() },
    from: other === item ? at() : placeOf(other),
  });
  const pickUp = () => ({
    all: (chosen().includes(item) ? chosen() : [item])
      .filter((each) => !each.locked())
      .map(standing),
    from: at(),
    lines: lines(),
  });
  let held: ReturnType<typeof pickUp> | undefined;

  const place = ({ by, scale, free }: Drag) => {
    const { all, from, lines: near } = held!;
    // A reach of nothing is how snapping is held off.
    const snapped = snap({ ...near, by, reach: free ? -1 : REACH / scale });
    const to = within({ x: from.x + snapped.by.x, y: from.y + snapped.by.y });
    const moved = { x: to.x - from.x, y: to.y - from.y };

    all.forEach((each) =>
      moveTo(each.item, within({ x: each.from.x + moved.x, y: each.from.y + moved.y })),
    );
    guides.set(snapped.guides);
  };

  const putBack = () =>
    held!.all.forEach(({ item: each, own }) => {
      each.x.set(own.x);
      each.y.set(own.y);
    });

  return {
    onGrab: ({ shiftKey, metaKey, ctrlKey }: PointerEvent) => {
      if (shiftKey || metaKey || ctrlKey) {
        togglePick(item);
        return false;
      }
      if (item.locked()) {
        pick(item);
        return false;
      }
      // Pressing one of several keeps them, so that they can be carried.
      if (!chosen().includes(item)) pick(item);
      held = pickUp();
      return true;
    },
    onDrag: (drag: Drag) => editor.quietly(() => place(drag)),
    onDrop: (drag: Drag | undefined) => {
      // Back unrecorded first, so that the move that counts starts from there.
      editor.quietly(putBack);
      if (drag) place(drag);
      // A mere click on one of several is a choice of that one.
      else pick(item);

      guides.set({});
      held = undefined;
    },
  };
};
