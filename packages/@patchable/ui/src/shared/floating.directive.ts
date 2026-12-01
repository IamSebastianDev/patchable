import { mounted } from '@grainular/nord';
import './floating.css';

/** Long enough to cross from the control to its popover. */
const LINGER = 200;

/** CSS anchors handle placement; the directive only owns the popover's lifetime. */
export const floating = mounted<HTMLElement>((box) => {
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const anchor = box.parentElement!;
  const name = `--floating-${crypto.randomUUID()}`;
  anchor.style.setProperty('anchor-name', name);
  box.style.setProperty('position-anchor', name);
  box.dataset['floating'] = box.dataset['axis'] ?? 'block';
  let pointed = false;
  let leaving: ReturnType<typeof setTimeout> | undefined;

  const show = () => {
    clearTimeout(leaving);
    if (box.isConnected && !box.matches(':popover-open')) box.showPopover();
  };
  const hide = () => {
    if (box.isConnected && box.matches(':popover-open')) box.hidePopover();
  };
  const leave = () => {
    clearTimeout(leaving);
    leaving = setTimeout(() => {
      if (!pointed && !anchor.matches(':focus-within')) hide();
    }, LINGER);
  };
  anchor.addEventListener(
    'pointerenter',
    () => {
      pointed = true;
      show();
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

  return () => {
    clearTimeout(leaving);
    hide();
    lifetime.abort();
  };
});
