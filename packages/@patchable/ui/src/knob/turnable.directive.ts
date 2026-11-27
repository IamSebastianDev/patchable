import { createDirective } from '@grainular/nord';
import type { Turning } from './create-turning.js';

/** Pixels of vertical drag for the whole range; Shift makes it five times finer. */
const TRAVEL = 180;
const FINE = 5;

const KEY_STEPS: Readonly<Record<string, number>> = {
  ArrowUp: 0.02,
  ArrowRight: 0.02,
  ArrowDown: -0.02,
  ArrowLeft: -0.02,
};

/**
 * Makes an element turn a value by dragging and by arrow keys. The drag listens
 * on the window, so the pointer may leave the knob while turning it.
 */
export const turnable = ({ moveBy }: Turning) => {
  const press = (event: KeyboardEvent) => {
    const step = KEY_STEPS[event.key];
    if (step === undefined) return;

    event.preventDefault();
    moveBy(event.shiftKey ? step / FINE : step);
  };

  return createDirective<HTMLElement>((knob) => {
    // Aborting a signal drops every listener registered with it.
    const lifetime = new AbortController();
    let gesture = new AbortController();

    const drag = (start: PointerEvent) => {
      start.preventDefault();
      knob.focus({ preventScroll: true });

      gesture.abort();
      gesture = new AbortController();
      const { signal } = gesture;
      let last = start.clientY;

      const move = ({ clientY, shiftKey }: PointerEvent) => {
        moveBy((last - clientY) / (shiftKey ? TRAVEL * FINE : TRAVEL));
        last = clientY;
      };
      const end = () => gesture.abort();

      window.addEventListener('pointermove', move, { signal });
      window.addEventListener('pointerup', end, { signal });
      window.addEventListener('pointercancel', end, { signal });
    };

    const { signal } = lifetime;
    knob.addEventListener('pointerdown', drag, { signal });
    knob.addEventListener('keydown', press, { signal });

    return () => {
      gesture.abort();
      lifetime.abort();
    };
  });
};
