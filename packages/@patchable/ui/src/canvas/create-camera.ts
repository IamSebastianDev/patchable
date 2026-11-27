import { grain, readonly } from '@grainular/grains';
import type { Point } from '../layout/point.js';

const ZOOM = { min: 0.25, max: 3 };
const HOME = { x: 0, y: 0, zoom: 1 };

/** Where the canvas is looked at from: how far it is shifted, and how close. */
export const createCamera = () => {
  const view = grain(HOME);

  const pan = (by: Point) => view.update(({ x, y, zoom }) => ({ x: x + by.x, y: y + by.y, zoom }));

  /** Zooms about a point on screen, which stays where it is. */
  const zoomAt = (point: Point, factor: number) =>
    view.update(({ x, y, zoom }) => {
      const next = Math.min(ZOOM.max, Math.max(ZOOM.min, zoom * factor));
      const ratio = next / zoom;

      return {
        x: point.x - (point.x - x) * ratio,
        y: point.y - (point.y - y) * ratio,
        zoom: next,
      };
    });

  const reset = () => view.set(HOME);

  return { view: readonly(view), pan, zoomAt, reset };
};

export type Camera = ReturnType<typeof createCamera>;
