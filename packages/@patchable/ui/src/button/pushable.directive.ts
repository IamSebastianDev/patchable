import { createDirective } from '@grainular/nord';
import { onPress } from '../shared/on-press.js';
import type { ButtonHandling } from './button-handling.js';

/** Binds the button once, and answers each press of it. */
const pressing =
  ({ onDown, onUp }: ButtonHandling) =>
  ({ button }: PointerEvent) => {
    if (button > 0) return undefined;
    onDown();

    return { move: () => undefined, end: onUp, cancel: onUp };
  };

/** Down for as long as the pointer is, wherever it is let go. */
export const pushable = (handling: ButtonHandling) =>
  createDirective<HTMLElement>((button) => onPress(button, { press: pressing(handling) }));
