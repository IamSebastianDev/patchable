import { scaleOf } from './scale-of.js';

/**
 * Where the pointer is on the case an element is in, in the coordinates cables
 * are drawn in.
 */
export const pointOnRail = (element: HTMLElement, { clientX, clientY }: PointerEvent) => {
  const rail = element.closest<HTMLElement>('[data-rail]')!;
  const { left, top } = rail.getBoundingClientRect();
  // The case may be zoomed on its canvas.
  const scale = scaleOf(rail);

  // Cables are drawn within the case's frame, which a wooden or metal one has.
  return {
    x: (clientX - left) / scale - rail.clientLeft,
    y: (clientY - top) / scale - rail.clientTop,
  };
};
