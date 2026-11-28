import type { CaseSize } from '@patchable/spec';
import { HP } from '../layout/panel-size.js';
import { scaleOf } from '../shared/scale-of.js';
import { caseGeometry } from './case-geometry.js';

type Options = {
  readonly stage: Element;
  readonly event: MouseEvent;
  readonly size: CaseSize;
};

/** The row and HP of the case under a point on screen, if it is over the case. */
export const placeAtPoint = ({ stage, event: { clientX, clientY }, size }: Options) => {
  const rail = stage.querySelector<HTMLElement>('[data-rail]');
  if (!rail) return undefined;

  const { left, top, right, bottom } = rail.getBoundingClientRect();
  if (clientX < left || clientX > right || clientY < top || clientY > bottom) return undefined;

  const scale = scaleOf(rail);
  const down = (clientY - top) / scale - rail.clientTop;

  return {
    row: Math.max(0, Math.min(size.rows - 1, caseGeometry(size).rowAt(down))),
    x: Math.max(0, Math.floor(((clientX - left) / scale - rail.clientLeft) / HP)),
  };
};
