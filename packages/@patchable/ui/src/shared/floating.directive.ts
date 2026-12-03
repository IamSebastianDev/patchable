import { mounted } from '@grainular/nord';
import { hoverHints } from './hover-hints.js';
import './floating.css';

/** Wait for the pointer to settle before opening a hint. */
const HOVER_DELAY = 500;

/** Long enough to cross from the control to its popover. */
const LINGER = 200;

/** CSS anchors handle placement; the directive only owns the popover's lifetime. */
export const floating = mounted<HTMLElement>((box) => {
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const anchor = box.parentElement!;
  const editable = Boolean(box.querySelector('input, select'));
  const name = `--floating-${crypto.randomUUID()}`;
  anchor.style.setProperty('anchor-name', name);
  box.style.setProperty('position-anchor', name);
  box.dataset['floating'] = box.dataset['axis'] ?? 'block';
  let pointed = false;
  let entering: ReturnType<typeof setTimeout> | undefined;
  let leaving: ReturnType<typeof setTimeout> | undefined;

  const show = () => {
    clearTimeout(entering);
    clearTimeout(leaving);
    if (
      !hoverHints.tooltips() &&
      !(editable && anchor.matches(':focus-visible, :has(:focus-visible)'))
    )
      return;
    if (box.isConnected && !box.matches(':popover-open')) box.showPopover();
  };
  const hide = () => {
    if (box.isConnected && box.matches(':popover-open')) box.hidePopover();
  };
  const leave = () => {
    clearTimeout(entering);
    clearTimeout(leaving);
    leaving = setTimeout(() => {
      if (!pointed && !anchor.matches(':focus-visible, :has(:focus-visible)')) hide();
    }, LINGER);
  };
  anchor.addEventListener(
    'pointerenter',
    () => {
      pointed = hoverHints.tooltips();
      clearTimeout(leaving);
      if (hoverHints.tooltips()) entering = setTimeout(show, HOVER_DELAY);
    },
    { signal },
  );
  anchor.addEventListener(
    'pointerleave',
    () => {
      pointed = false;
      leave();
    },
    { signal },
  );
  anchor.addEventListener('focusin', show, { signal });
  anchor.addEventListener('focusout', leave, { signal });
  anchor.addEventListener('keydown', show, { signal });

  // A changed setting also dismisses a hint that is already open or waiting.
  const stop = hoverHints.tooltips.subscribe((shown) => {
    if (shown) return;

    pointed = false;
    clearTimeout(entering);
    if (!editable || !box.contains(document.activeElement)) hide();
  });

  return () => {
    stop();
    clearTimeout(entering);
    clearTimeout(leaving);
    hide();
    lifetime.abort();
  };
});
