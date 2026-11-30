import { derived } from '@grainular/grains';
import { createDirective } from '@grainular/nord';
import { distinct } from '../shared/distinct.js';
import type { Camera } from './create-camera.js';

/** How long the zoom has to stay as it is before it counts as done. */
const SETTLED = 200;

/**
 * Marks an element with `data-redraw` for a moment once a zoom is done. An element
 * hinted with `will-change: transform` keeps the picture it had and is stretched,
 * which blurs it close up. Its styles drop the hint while marked, so Chrome draws
 * it anew at the size it now is. Panning changes no size, so it marks nothing.
 */
export const redrawsAfterZoom = (camera: Camera) =>
  createDirective<HTMLElement>((element) => {
    let waiting: ReturnType<typeof setTimeout> | undefined;
    let frame = 0;

    const unmark = () => element.removeAttribute('data-redraw');
    // Two frames, so that one is drawn without the hint before it comes back.
    const redraw = () => {
      element.setAttribute('data-redraw', '');
      frame = requestAnimationFrame(() => (frame = requestAnimationFrame(unmark)));
    };

    const followed = distinct(derived(camera.view, ({ zoom }) => zoom)).subscribe(() => {
      clearTimeout(waiting);
      waiting = setTimeout(redraw, SETTLED);
    });

    return () => {
      followed();
      clearTimeout(waiting);
      cancelAnimationFrame(frame);
    };
  });
