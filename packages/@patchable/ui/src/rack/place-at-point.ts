import { HP } from '../layout/panel-size.js';
import { scaleOf } from '../shared/scale-of.js';
import { caseGeometry } from './case-geometry.js';

/** The row and HP of the case under a point on screen, if it is over the case. */
export const placeAtPoint = (stage: Element, { clientX, clientY }: MouseEvent) => {
  const rail = stage.querySelector<HTMLElement>('[data-rail]');
  if (!rail) return undefined;

  const { left, top, right, bottom } = rail.getBoundingClientRect();
  if (clientX < left || clientX > right || clientY < top || clientY > bottom) return undefined;

  const scale = scaleOf(rail);

  return {
    row: Math.max(0, Math.floor(((clientY - top) / scale - rail.clientTop) / caseGeometry.pitch)),
    x: Math.max(0, Math.floor(((clientX - left) / scale - rail.clientLeft) / HP)),
  };
};
