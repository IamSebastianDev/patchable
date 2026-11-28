import { createDirective } from '@grainular/nord';

/** Long enough to cross from the control to its popover. */
const LINGER = 200;
/** Between the control and its popover, in pixels. */
const GAP = 4;

/**
 * Opens a popover by its parent while that is pointed at or holds the focus,
 * which takes in whatever in the popover is being used.
 */
export const floating = createDirective<HTMLElement>((box) => {
  const lifetime = new AbortController();
  const { signal } = lifetime;
  let pointed = false;
  let frame = 0;
  let leaving: ReturnType<typeof setTimeout> | undefined;

  // Followed from frame to frame, as the control can be carried or zoomed away.
  const follow = () => {
    const anchor = box.parentElement!;
    if (!anchor.checkVisibility()) return box.hidePopover();

    const { left, width, top, bottom } = anchor.getBoundingClientRect();
    const below = bottom + GAP;
    const fits = below + box.offsetHeight <= window.innerHeight;
    // Which side of its control it is on, for whatever points back at it.
    box.dataset['side'] = fits ? 'below' : 'above';
    box.style.left = `${left + width / 2}px`;
    box.style.top = `${fits ? below : top - GAP - box.offsetHeight}px`;
    frame = requestAnimationFrame(follow);
  };

  const show = () => {
    clearTimeout(leaving);
    if (!box.isConnected || box.matches(':popover-open')) return;

    box.showPopover();
    follow();
  };
  const hide = () => {
    cancelAnimationFrame(frame);
    if (box.isConnected && box.matches(':popover-open')) box.hidePopover();
  };
  const leave = () => {
    clearTimeout(leaving);
    leaving = setTimeout(() => {
      if (!pointed && !box.parentElement?.matches(':focus-within')) hide();
    }, LINGER);
  };

  // Only once it is in the page does it have a parent to listen to.
  queueMicrotask(() => {
    const anchor = box.parentElement;
    if (!anchor || signal.aborted) return;

    const enter = () => {
      pointed = true;
      show();
    };
    const left = () => {
      pointed = false;
      leave();
    };
    anchor.addEventListener('pointerenter', enter, { signal });
    anchor.addEventListener('pointerleave', left, { signal });
    anchor.addEventListener('focusin', show, { signal });
    anchor.addEventListener('focusout', leave, { signal });
  });

  return () => {
    clearTimeout(leaving);
    hide();
    lifetime.abort();
  };
});
