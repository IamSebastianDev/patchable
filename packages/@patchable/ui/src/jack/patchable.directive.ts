import { createDirective } from '@grainular/nord';
import type { Plug } from '../cable/cable.js';
import type { Patching } from '../cable/create-patching.js';
import { plugAt } from './plug-at.js';

type Options = {
  readonly patching: Patching;
  readonly plug: Plug;
};

/**
 * Makes a jack something cables can be dragged from. The pointer is followed on
 * the window, since a drag ends on some other element. With the keyboard, Delete
 * pulls the cable out of an input.
 */
export const patchable = ({ patching, plug }: Options) => {
  const press = ({ key }: KeyboardEvent) => {
    const deletes = key === 'Delete' || key === 'Backspace';
    if (deletes && patching.directionOf(plug) === 'in') patching.unplug(plug);
  };

  return createDirective<HTMLElement>((jack) => {
    const lifetime = new AbortController();
    let gesture = new AbortController();

    /** Pointer position in the coordinates the cables are drawn in. */
    const pointOf = ({ clientX, clientY }: PointerEvent) => {
      const { left, top } = jack.closest('[data-rail]')!.getBoundingClientRect();

      return { x: clientX - left, y: clientY - top };
    };

    const start = (event: PointerEvent) => {
      event.preventDefault();

      gesture.abort();
      gesture = new AbortController();
      const { signal } = gesture;

      const move = (next: PointerEvent) =>
        patching.move(pointOf(next), plugAt(next.clientX, next.clientY));

      const end = ({ clientX, clientY }: PointerEvent) => {
        gesture.abort();
        patching.drop(plugAt(clientX, clientY));
      };

      const cancel = () => {
        gesture.abort();
        patching.cancel();
      };

      patching.grab(plug, pointOf(event));
      window.addEventListener('pointermove', move, { signal });
      window.addEventListener('pointerup', end, { signal });
      window.addEventListener('pointercancel', cancel, { signal });
    };

    const { signal } = lifetime;
    jack.addEventListener('pointerdown', start, { signal });
    jack.addEventListener('keydown', press, { signal });

    return () => {
      gesture.abort();
      lifetime.abort();
    };
  });
};
