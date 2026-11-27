import { createDirective } from '@grainular/nord';
import type { Plug } from '@patchable/spec';
import type { Patching } from '../cable/create-patching.js';
import { onPress } from '../shared/on-press.js';
import { scaleOf } from '../shared/scale-of.js';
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

  const end = ({ clientX, clientY }: PointerEvent) => patching.drop(plugAt(clientX, clientY));

  return createDirective<HTMLElement>((jack) => {
    /** Pointer position in the coordinates the cables are drawn in. */
    const pointOf = ({ clientX, clientY }: PointerEvent) => {
      const rail = jack.closest<HTMLElement>('[data-rail]')!;
      const { left, top } = rail.getBoundingClientRect();
      // The case may be zoomed on its canvas.
      const scale = scaleOf(rail);

      return { x: (clientX - left) / scale, y: (clientY - top) / scale };
    };
    const move = (next: PointerEvent) =>
      patching.move(pointOf(next), plugAt(next.clientX, next.clientY));

    const grab = (down: PointerEvent) => {
      down.preventDefault();
      patching.grab(plug, pointOf(down));

      return { move, end, cancel: patching.cancel };
    };

    return onPress(jack, { press: grab, keydown: press });
  });
};
