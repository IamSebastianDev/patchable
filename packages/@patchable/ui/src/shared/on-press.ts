import { followPointer } from './follow-pointer.js';

type Presses = {
  /** What follows this press, if it starts anything. */
  readonly press: (down: PointerEvent) => Parameters<typeof followPointer>[0] | undefined;
  readonly keydown?: (event: KeyboardEvent) => void;
};

/**
 * Listens for presses on an element, follows each until it is let go, and gives
 * back the way to stop all of it: what a directive that drags returns.
 */
export const onPress = (element: HTMLElement, { press, keydown }: Presses) => {
  const lifetime = new AbortController();
  const { signal } = lifetime;
  let release: (() => void) | undefined;

  const start = (down: PointerEvent) => {
    // Other buttons are for menus, and press nothing.
    if (down.button > 0) return;

    const follow = press(down);
    if (!follow) return;

    release?.();
    release = followPointer(follow);
  };

  element.addEventListener('pointerdown', start, { signal });
  if (keydown) element.addEventListener('keydown', keydown, { signal });

  return () => {
    release?.();
    lifetime.abort();
  };
};
