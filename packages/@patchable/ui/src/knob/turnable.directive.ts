import { createDirective } from '@grainular/nord';
import { onPress } from '../shared/on-press.js';
import type { Turning } from './create-turning.js';

/** Pixels of vertical drag on screen for the whole range; Shift makes it five times finer. */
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
export const turnable = (
  { moveBy, step: nudgeBy }: Turning,
  travel: (element: HTMLElement) => number = () => TRAVEL,
) => {
  const nudge = (event: KeyboardEvent) => {
    const step = KEY_STEPS[event.key];
    if (step === undefined) return;

    event.preventDefault();
    nudgeBy(event.shiftKey ? step / FINE : step);
  };

  return createDirective<HTMLElement>((knob) => {
    const drag = (start: PointerEvent) => {
      start.preventDefault();
      // Focused for the arrow keys that may follow, but a pointer needs no ring:
      // Chrome draws one for a focus it did not see the mouse make.
      knob.focus({ preventScroll: true, focusVisible: false });

      let last = start.clientY;
      const whole = travel(knob);

      const move = ({ clientY, shiftKey }: PointerEvent) => {
        moveBy((last - clientY) / (shiftKey ? whole * FINE : whole));
        last = clientY;
      };

      return { move, end: () => undefined };
    };

    return onPress(knob, { press: drag, keydown: nudge });
  });
};
