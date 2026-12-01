import { createDirective } from '@grainular/nord';
import { followPointer } from '../shared/follow-pointer.js';
import { spaceClaims } from '../shared/space-claims.js';
import type { Camera } from './create-camera.js';

/**
 * While Space is held, a drag anywhere on the canvas moves it, whatever lies
 * under the pointer. The element says so in `data-hand`, for the cursor.
 */
export const hand = (camera: Camera) =>
  createDirective<HTMLElement>((canvas) => {
    const lifetime = new AbortController();
    const { signal } = lifetime;
    let held = false;
    let release: (() => void) | undefined;

    const hold = (next: boolean) => {
      held = next;
      canvas.dataset['hand'] = String(next);
    };

    const keydown = (event: KeyboardEvent) => {
      const { key, target } = event;
      if (key !== ' ' || (target instanceof Element && target.closest(spaceClaims))) return;
      if (document.querySelector('dialog[open]')) return;

      // A focused button is not to be pressed by it, nor the page scrolled.
      event.preventDefault();
      hold(true);
    };

    const keyup = (event: KeyboardEvent) => {
      if (event.key !== ' ' || !held) return;

      event.preventDefault();
      hold(false);
    };

    const drag = (down: PointerEvent) => {
      if (!held || down.button > 0) return;
      // Nothing under the pointer is to be pressed, moved or chosen.
      down.preventDefault();
      down.stopImmediatePropagation();

      let last = { x: down.clientX, y: down.clientY };
      const move = ({ clientX, clientY }: PointerEvent) => {
        camera.pan({ x: clientX - last.x, y: clientY - last.y });
        last = { x: clientX, y: clientY };
      };

      release?.();
      release = followPointer({ move, end: () => undefined });
    };

    window.addEventListener('keydown', keydown, { signal });
    window.addEventListener('keyup', keyup, { signal });
    // Let go elsewhere, the key would otherwise seem held for good.
    window.addEventListener('blur', () => hold(false), { signal });
    canvas.addEventListener('pointerdown', drag, { signal, capture: true });

    return () => {
      release?.();
      lifetime.abort();
    };
  });
