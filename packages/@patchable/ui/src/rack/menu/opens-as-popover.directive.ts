import { createDirective } from '@grainular/nord';

/**
 * Opens a popover as soon as it is in the page, and says once it has been closed:
 * by a press elsewhere or Escape, which a popover sees to itself, or because what
 * is under it was scrolled or zoomed away.
 */
export const opensAsPopover = (closed: () => void, pointerId?: number) =>
  createDirective<HTMLElement>((box) => {
    const lifetime = new AbortController();
    const { signal } = lifetime;
    const scrolled = ({ target }: Event) => {
      if (!(target instanceof Node && box.contains(target))) box.hidePopover();
    };

    queueMicrotask(() => {
      if (!box.isConnected) return;
      box.showPopover();
      if (pointerId !== undefined) box.setPointerCapture(pointerId);
    });
    box.addEventListener(
      'toggle',
      (event) => {
        if (event instanceof ToggleEvent && event.newState === 'closed') closed();
      },
      { signal },
    );
    box.addEventListener('contextmenu', (event) => event.preventDefault(), { signal });
    window.addEventListener('wheel', scrolled, { signal, capture: true });

    return () => lifetime.abort();
  });
