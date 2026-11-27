import { createDirective } from '@grainular/nord';
import type { Plug } from '@patchable/spec';
import type { Patching } from '../cable/create-patching.js';
import { followPointer } from '../shared/follow-pointer.js';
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
    let release: (() => void) | undefined;

    /** Pointer position in the coordinates the cables are drawn in. */
    const pointOf = ({ clientX, clientY }: PointerEvent) => {
      const { left, top } = jack.closest('[data-rail]')!.getBoundingClientRect();

      return { x: clientX - left, y: clientY - top };
    };

    const start = (event: PointerEvent) => {
      event.preventDefault();

      const move = (next: PointerEvent) =>
        patching.move(pointOf(next), plugAt(next.clientX, next.clientY));
      const end = ({ clientX, clientY }: PointerEvent) => patching.drop(plugAt(clientX, clientY));

      release?.();
      patching.grab(plug, pointOf(event));
      release = followPointer({ move, end, cancel: patching.cancel });
    };

    const { signal } = lifetime;
    jack.addEventListener('pointerdown', start, { signal });
    jack.addEventListener('keydown', press, { signal });

    return () => {
      release?.();
      lifetime.abort();
    };
  });
};
