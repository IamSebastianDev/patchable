import { createDirective } from '@grainular/nord';
import type { Point } from '../layout/point.js';
import { followPointer } from '../shared/follow-pointer.js';
import { scaleOf } from '../shared/scale-of.js';

type Options = {
  readonly onGrab: () => void;
  /** How far it was carried, in pixels. Not called for a mere click. */
  readonly onMove: (by: Point) => void;
};

/** Below this, a press is a click that wobbled. */
const THRESHOLD = 3;

/**
 * Drags an element around. Only the element moves while dragging; the change is
 * reported once, on release. With `data-moves`, the element is a handle for the
 * ancestor that selector names.
 */
export const movable = ({ onGrab, onMove }: Options) =>
  createDirective<HTMLElement>((element) => {
    const lifetime = new AbortController();
    let release: (() => void) | undefined;

    const start = (down: PointerEvent) => {
      down.preventDefault();
      onGrab();

      const target = element.dataset['moves']
        ? element.closest<HTMLElement>(element.dataset['moves'])!
        : element;
      const offset = ({ clientX, clientY }: PointerEvent) => ({
        x: clientX - down.clientX,
        y: clientY - down.clientY,
      });
      const put = (transform: string) => {
        target.style.transform = transform;
      };

      // The pointer moves on screen, the element in the zoomed canvas.
      const scale = scaleOf(target);
      const inside = ({ x, y }: Point) => ({ x: x / scale, y: y / scale });

      const move = (event: PointerEvent) => {
        const { x, y } = inside(offset(event));
        put(`translate(${x}px, ${y}px)`);
      };
      const end = (event: PointerEvent) => {
        put('');

        const by = offset(event);
        if (Math.hypot(by.x, by.y) >= THRESHOLD) onMove(inside(by));
      };

      release?.();
      release = followPointer({ move, end, cancel: () => put('') });
    };

    element.addEventListener('pointerdown', start, { signal: lifetime.signal });

    return () => {
      release?.();
      lifetime.abort();
    };
  });
