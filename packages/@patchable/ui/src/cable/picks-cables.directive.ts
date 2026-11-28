import { createDirective } from '@grainular/nord';
import { onPress } from '../shared/on-press.js';
import { cableAt } from './cable-at.js';

/** Further than this, a press was a drag and no click. */
const SLACK = 3;

/**
 * Picks the cable clicked on, or none. Cables take no pointer events, so nothing
 * under them is ever out of reach: a click on a control is the control's.
 */
export const picksCables = (onPick: (input: string | undefined) => void) =>
  createDirective<HTMLElement>((canvas) => {
    const press = (down: PointerEvent) => {
      const { target, clientX, clientY } = down;
      if (target instanceof Element && target.closest('button, label, input')) return undefined;

      const end = (up: PointerEvent) => {
        if (Math.hypot(up.clientX - clientX, up.clientY - clientY) < SLACK) {
          onPick(cableAt(canvas, up));
        }
      };

      return { move: () => undefined, end };
    };

    return onPress(canvas, { press });
  });
