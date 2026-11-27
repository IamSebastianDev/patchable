type Handlers = {
  readonly move: (event: PointerEvent) => void;
  readonly end: (event: PointerEvent) => void;
  readonly cancel?: () => void;
};

/**
 * Follows a pointer from a press until it lets go, on the window, since a drag
 * may leave the element it began on. Returns the way to stop early.
 */
export const followPointer = ({ move, end, cancel }: Handlers) => {
  // Aborting drops every listener registered with the signal.
  const gesture = new AbortController();
  const { signal } = gesture;

  const finish = (event: PointerEvent) => {
    gesture.abort();
    end(event);
  };
  const abandon = () => {
    gesture.abort();
    cancel?.();
  };

  window.addEventListener('pointermove', move, { signal });
  window.addEventListener('pointerup', finish, { signal });
  window.addEventListener('pointercancel', abandon, { signal });

  return () => gesture.abort();
};
