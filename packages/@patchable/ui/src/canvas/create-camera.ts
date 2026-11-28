import { grain, readonly } from '@grainular/grains';
import type { Point } from '../layout/point.js';

const ZOOM = { min: 0.25, max: 3 };
const HOME = { x: 0, y: 0, zoom: 1 };

type Size = {
  readonly width: number;
  readonly height: number;
};

type Fit = {
  readonly content: Size;
  readonly room: Size;
  /** No closer than this, however much room there is. */
  readonly most?: number;
};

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

  /** Zooms so that something of that size is all in view, from where it is anchored. */
  const fit = ({ content, room, most = ZOOM.max }: Fit) => {
    const closest = Math.min(room.width / content.width, room.height / content.height);
    view.set({ ...HOME, zoom: Math.min(most, Math.max(ZOOM.min, closest)) });
  };

  return { view: readonly(view), pan, zoomAt, reset, fit };
};

export type Camera = ReturnType<typeof createCamera>;
