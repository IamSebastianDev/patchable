import { createDirective } from '@grainular/nord';
import type { Point } from '../layout/point.js';
import { followPointer } from '../shared/follow-pointer.js';
import { scaleOf } from '../shared/scale-of.js';

type Options = {
  readonly onGrab: () => void;
  /** How far it has been carried so far, in pixels of the element's canvas. */
  readonly onDrag: (by: Point) => void;
  /** Let go. `undefined` for a mere click, or a gesture taken away. */
  readonly onDrop: (by: Point | undefined) => void;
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
      const offset = ({ clientX, clientY }: PointerEvent) => ({
        x: (clientX - down.clientX) / scale,
        y: (clientY - down.clientY) / scale,
      });

      const move = (event: PointerEvent) => onDrag(offset(event));
      const end = (event: PointerEvent) => {
        const by = offset(event);
        const moved = Math.hypot(by.x, by.y) * scale >= THRESHOLD;

        onDrop(moved ? by : undefined);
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
