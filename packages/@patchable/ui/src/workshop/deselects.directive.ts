import { createDirective } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { CLAIMED } from '../canvas/claimed.js';
import { onPress } from '../shared/on-press.js';

/** Further than this, a press has moved the canvas and was no click. */
const SLACK = 3;

/**
 * A click on nothing in particular, the bare panel included, lets go of the
 * selection, as Escape does. The module's own properties show again.
 */
export const deselects = ({ select }: Editor) => {
  const keydown = ({ key }: KeyboardEvent) => {
    if (key === 'Escape') select(undefined);
  };

  const press = ({ target, button, clientX, clientY }: PointerEvent) => {
    if (button > 0 || (target instanceof Element && target.closest(CLAIMED))) return undefined;

    const end = (up: PointerEvent) => {
      if (Math.hypot(up.clientX - clientX, up.clientY - clientY) < SLACK) select(undefined);
    };

    return { move: () => undefined, end };
  };

  return createDirective<HTMLElement>((element) => onPress(element, { press, keydown }));
};
