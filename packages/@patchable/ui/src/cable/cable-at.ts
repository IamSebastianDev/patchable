import { scaleOf } from '../shared/scale-of.js';

/** The input of the topmost cable under a point on screen, if one is there. */
export const cableAt = (canvas: Element, { clientX, clientY }: MouseEvent) => {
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
