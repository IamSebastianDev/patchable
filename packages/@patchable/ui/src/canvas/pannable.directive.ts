import { createDirective } from '@grainular/nord';
import { followPointer } from '../shared/follow-pointer.js';
import type { Camera } from './create-camera.js';

/** What has its own use for a drag: everything else moves the canvas. */
const CLAIMED = 'button, input, select, [data-handle], [data-chip]';

/** How fast a pinch or a modified scroll zooms. */
const ZOOM_SPEED = 0.01;

/**
 * Makes an element a design canvas: drag empty space or scroll to move about,
 * pinch or scroll with Ctrl or ⌘ to zoom towards the pointer.
 */
export const pannable = (camera: Camera) =>
  createDirective<HTMLElement>((canvas) => {
    const lifetime = new AbortController();
    let release: (() => void) | undefined;

    const drag = ({ target, button, clientX, clientY }: PointerEvent) => {
      if (button > 0 || (target instanceof Element && target.closest(CLAIMED))) return;

      let last = { x: clientX, y: clientY };

      const move = (next: PointerEvent) => {
        camera.pan({ x: next.clientX - last.x, y: next.clientY - last.y });
        last = { x: next.clientX, y: next.clientY };
      };

      release?.();
      release = followPointer({ move, end: () => undefined });
    };

    const scroll = (event: WheelEvent) => {
      // The page must neither scroll nor zoom along.
      event.preventDefault();

      const { ctrlKey, metaKey, deltaX, deltaY, clientX, clientY } = event;
      if (!ctrlKey && !metaKey) return camera.pan({ x: -deltaX, y: -deltaY });

      // The point is measured from where the world is anchored, which is where it
      // is on screen now, less how far it has been shifted. Measured rather than
      // taken from `offsetLeft`, which rounds to whole pixels.
      const world = canvas.querySelector('[data-world]')!.getBoundingClientRect();
      const { x, y } = camera.view();
      const point = { x: clientX - world.left + x, y: clientY - world.top + y };

      camera.zoomAt(point, Math.exp(-deltaY * ZOOM_SPEED));
    };

    const { signal } = lifetime;
    canvas.addEventListener('pointerdown', drag, { signal });
    canvas.addEventListener('wheel', scroll, { signal, passive: false });

    return () => {
      release?.();
      lifetime.abort();
    };
  });
