import { createDirective } from '@grainular/nord';
import { onPress } from '../shared/on-press.js';
import { scaleOf } from '../shared/scale-of.js';

/** Further than this, a press was a drag and no click. */
const SLACK = 3;

/** The input of the topmost cable under a point on screen, if one is there. */
const cableAt = (canvas: Element, { clientX, clientY }: PointerEvent) => {
  const rail = canvas.querySelector<HTMLElement>('[data-rail] > svg')?.parentElement;
  if (!rail) return undefined;

  const { left, top } = rail.getBoundingClientRect();
  const scale = scaleOf(rail);
  // Within the case's frame, which cables are drawn in.
  const point = new DOMPoint(
    (clientX - left) / scale - rail.clientLeft,
    (clientY - top) / scale - rail.clientTop,
  );

  return [...rail.querySelectorAll<SVGPathElement>('path[data-cable]')].findLast((path) =>
    path.isPointInStroke(point),
  )?.dataset['cable'];
};

/**
 * Picks the cable clicked on, or none. Cables take no pointer events, so nothing
 * under them is ever out of reach: a click on a control is the control's.
 */
export const picksCables = (onPick: (input: string | undefined) => void) =>
  createDirective<HTMLElement>((canvas) => {
    const press = (down: PointerEvent) => {
      const { target, button, clientX, clientY } = down;
      if (button > 0 || (target instanceof Element && target.closest('button'))) return undefined;

      const end = (up: PointerEvent) => {
        if (Math.hypot(up.clientX - clientX, up.clientY - clientY) < SLACK) {
          onPick(cableAt(canvas, up));
        }
      };

      return { move: () => undefined, end };
    };

    return onPress(canvas, { press });
  });
