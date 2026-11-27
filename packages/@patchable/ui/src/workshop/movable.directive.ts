import { createDirective } from '@grainular/nord';
import type { Point } from '../layout/point.js';
import { followPointer } from '../shared/follow-pointer.js';
import { scaleOf } from '../shared/scale-of.js';

export type Drag = {
  /** How far it has been carried, in pixels of the element's canvas. */
  readonly by: Point;
  /** How much that canvas is magnified on screen. */
  readonly scale: number;
  /** Alt is held: put it exactly where the pointer says. */
  readonly free: boolean;
};

type Options = {
  readonly onGrab: () => void;
  readonly onDrag: (drag: Drag) => void;
  /** Let go. `undefined` for a mere click, or a gesture taken away. */
  readonly onDrop: (drag: Drag | undefined) => void;
};

/** Below this, a press is a click that wobbled. */
const THRESHOLD = 3;

/** Lets an element be dragged. What moves, and when, is up to the caller. */
export const movable = ({ onGrab, onDrag, onDrop }: Options) =>
  createDirective<HTMLElement>((element) => {
    const lifetime = new AbortController();
    let release: (() => void) | undefined;

    const start = (down: PointerEvent) => {
      down.preventDefault();
      onGrab();

      // The pointer moves on screen, the element in the zoomed canvas.
      const scale = scaleOf(element);
      const dragged = ({ clientX, clientY, altKey }: PointerEvent) => ({
        by: { x: (clientX - down.clientX) / scale, y: (clientY - down.clientY) / scale },
        scale,
        free: altKey,
      });

      const move = (event: PointerEvent) => onDrag(dragged(event));
      const end = (event: PointerEvent) => {
        const drag = dragged(event);
        const moved = Math.hypot(drag.by.x, drag.by.y) * scale >= THRESHOLD;

        onDrop(moved ? drag : undefined);
      };

      release?.();
      release = followPointer({ move, end, cancel: () => onDrop(undefined) });
    };

    element.addEventListener('pointerdown', start, { signal: lifetime.signal });

    return () => {
      release?.();
      lifetime.abort();
    };
  });
