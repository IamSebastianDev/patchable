import { createDirective } from '@grainular/nord';
import type { Point } from '../layout/point.js';

type Options = {
  readonly onGrab: () => void;
  /** How far it was carried, in pixels. Not called for a mere click. */
  readonly onMove: (by: Point) => void;
};

/** Below this, a press is a click that wobbled. */
const THRESHOLD = 3;

/**
 * Drags an element around. Only the element moves while dragging; the change is
 * reported once, on release.
 */
export const movable = ({ onGrab, onMove }: Options) =>
  createDirective<HTMLElement>((element) => {
    const lifetime = new AbortController();
    let gesture = new AbortController();

    const start = (down: PointerEvent) => {
      down.preventDefault();
      onGrab();

      gesture.abort();
      gesture = new AbortController();
      const { signal } = gesture;

      const offset = ({ clientX, clientY }: PointerEvent) => ({
        x: clientX - down.clientX,
        y: clientY - down.clientY,
      });

      const move = (event: PointerEvent) => {
        const { x, y } = offset(event);
        element.style.transform = `translate(${x}px, ${y}px)`;
      };

      const end = (event: PointerEvent) => {
        gesture.abort();
        element.style.transform = '';

        const by = offset(event);
        if (Math.hypot(by.x, by.y) >= THRESHOLD) onMove(by);
      };

      const cancel = () => {
        gesture.abort();
        element.style.transform = '';
      };

      window.addEventListener('pointermove', move, { signal });
      window.addEventListener('pointerup', end, { signal });
      window.addEventListener('pointercancel', cancel, { signal });
    };

    element.addEventListener('pointerdown', start, { signal: lifetime.signal });

    return () => {
      gesture.abort();
      lifetime.abort();
    };
  });
