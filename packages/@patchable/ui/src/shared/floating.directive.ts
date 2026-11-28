import { createDirective } from '@grainular/nord';

/** Long enough to cross from the control to its popover. */
const LINGER = 200;
/** Between the control and its popover, in pixels. */
const GAP = 4;

type Placed = {
  readonly side: 'below' | 'above' | 'right' | 'left';
  readonly x: number;
  readonly y: number;
};

/** Below the control and centred on it, or above where there is no room. */
const block = (anchor: DOMRect, box: HTMLElement): Placed => {
  const fits = anchor.bottom + GAP + box.offsetHeight <= window.innerHeight;
  const x = anchor.left + anchor.width / 2;

  return fits
    ? { side: 'below', x, y: anchor.bottom + GAP }
    : { side: 'above', x, y: anchor.top - GAP - box.offsetHeight };
};

/** Right of the control and level with it, or left where there is no room. */
const inline = (anchor: DOMRect, box: HTMLElement): Placed => {
  const fits = anchor.right + GAP + box.offsetWidth <= window.innerWidth;
  const y = anchor.top + anchor.height / 2 - box.offsetHeight / 2;

  return fits
    ? { side: 'right', x: anchor.right + GAP, y }
    : { side: 'left', x: anchor.left - GAP - box.offsetWidth, y };
};

/**
 * Opens a popover by its parent while that is pointed at or holds the focus,
 * which takes in whatever in the popover is being used. It goes below, or beside
 * the parent where it says `data-axis="inline"`.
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

    const place = box.dataset['axis'] === 'inline' ? inline : block;
    const { side, x, y } = place(anchor.getBoundingClientRect(), box);
    // Which side of its control it is on, for whatever points back at it.
    box.dataset['side'] = side;
    box.style.left = `${x}px`;
    box.style.top = `${y}px`;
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
