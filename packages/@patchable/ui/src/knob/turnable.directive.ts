import { createDirective } from '@grainular/nord';
import { followPointer } from '../shared/follow-pointer.js';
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
export const turnable = ({ moveBy }: Turning, travel: () => number = () => TRAVEL) => {
  const press = (event: KeyboardEvent) => {
    const step = KEY_STEPS[event.key];
    if (step === undefined) return;

    event.preventDefault();
    moveBy(event.shiftKey ? step / FINE : step);
  };

  return createDirective<HTMLElement>((knob) => {
    const lifetime = new AbortController();
    let release: (() => void) | undefined;

    const drag = (start: PointerEvent) => {
      start.preventDefault();
      knob.focus({ preventScroll: true });

      let last = start.clientY;

      const move = ({ clientY, shiftKey }: PointerEvent) => {
        moveBy((last - clientY) / (shiftKey ? travel() * FINE : travel()));
        last = clientY;
      };

      release?.();
      release = followPointer({ move, end: () => undefined });
    };

    const { signal } = lifetime;
    knob.addEventListener('pointerdown', drag, { signal });
    knob.addEventListener('keydown', press, { signal });

    return () => {
      release?.();
      lifetime.abort();
    };
  });
};
