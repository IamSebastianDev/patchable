import { createDirective } from '@grainular/nord';
import type { Point } from '../layout/point.js';
import { onPress } from '../shared/on-press.js';
import { scaleOf } from '../shared/scale-of.js';

export type Drag = {
  /** How far it has been carried, in pixels of the element's canvas. */
  readonly by: Point;
  /** How much that canvas is magnified on screen. */
  readonly scale: number;
  /** Alt is held: put it exactly where the pointer says. */
  readonly free: boolean;
  /** Shift is held: keep its shape. */
  readonly proportional: boolean;
};

type Options = {
  /** Answers `false` where the press is not the start of a drag. */
  readonly onGrab: (down: PointerEvent) => boolean | void;
  readonly onDrag: (drag: Drag) => void;
  /** Let go. `undefined` for a mere click, or a gesture taken away. */
  readonly onDrop: (drag: Drag | undefined) => void;
};

/** Below this, a press is a click that wobbled. */
const THRESHOLD = 3;

/** Lets an element be dragged. What moves, and when, is up to the caller. */
export const movable = ({ onGrab, onDrag, onDrop }: Options) =>
  createDirective<HTMLElement>((element) => {
    const press = (down: PointerEvent) => {
      down.preventDefault();
      if (onGrab(down) === false) return undefined;

      // The pointer moves on screen, the element in the zoomed canvas.
      const scale = scaleOf(element);
      const dragged = ({ clientX, clientY, altKey, shiftKey }: PointerEvent) => ({
        by: { x: (clientX - down.clientX) / scale, y: (clientY - down.clientY) / scale },
        scale,
        free: altKey,
        proportional: shiftKey,
      });

      const move = (event: PointerEvent) => onDrag(dragged(event));
      const end = (event: PointerEvent) => {
        const drag = dragged(event);
        const moved = Math.hypot(drag.by.x, drag.by.y) * scale >= THRESHOLD;

        onDrop(moved ? drag : undefined);
      };

      return { move, end, cancel: () => onDrop(undefined) };
    };

    return onPress(element, { press });
  });
