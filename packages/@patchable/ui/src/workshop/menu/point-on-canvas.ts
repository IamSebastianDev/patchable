import type { Point } from '../../layout/point.js';
import { scaleOf } from '../../shared/scale-of.js';
import { toHalf } from '../../shared/to-half.js';

/**
 * Where on the panel, or on the board, a spot of the screen is. Beside it counts
 * as its nearest edge, so that nothing is put out of reach.
 */
export const pointOnCanvas = (canvas: HTMLElement, { clientX, clientY }: MouseEvent): Point => {
  const { left, top, width, height } = canvas.getBoundingClientRect();
  const scale = scaleOf(canvas);
  const along = (offset: number, size: number) =>
    toHalf(Math.min(size, Math.max(0, offset)) / scale);

  return { x: along(clientX - left, width), y: along(clientY - top, height) };
};
