import { createDirective } from '@grainular/nord';

/** Room left between a menu and the edge of the window. */
const MARGIN = 8;

/**
 * Keeps a floating box inside the window, and closes it on a press elsewhere, on
 * Escape, and when what is under it is scrolled or zoomed away.
 */
export const staysInside = (close: () => void) =>
  createDirective<HTMLElement>((box) => {
    const lifetime = new AbortController();
    const { signal } = lifetime;
    const outside = ({ target }: Event) => {
      if (!(target instanceof Node && box.contains(target))) close();
    };

    // Once it is in the page, it has a size to be moved by.
    queueMicrotask(() => {
      const { right, bottom } = box.getBoundingClientRect();
      box.style.translate = `${Math.min(0, innerWidth - MARGIN - right)}px ${Math.min(0, innerHeight - MARGIN - bottom)}px`;
    });

    window.addEventListener('pointerdown', outside, { signal, capture: true });
    window.addEventListener('wheel', outside, { signal, capture: true });
    window.addEventListener('keydown', ({ key }) => key === 'Escape' && close(), { signal });
    box.addEventListener('contextmenu', (event) => event.preventDefault(), { signal });

    return () => lifetime.abort();
  });
