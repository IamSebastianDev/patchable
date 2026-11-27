import { createDirective } from '@grainular/nord';
import type { EndModel } from '@patchable/editor';
import { followPointer } from '../shared/follow-pointer.js';
import { scaleOf } from '../shared/scale-of.js';
import type { Wiring } from './create-wiring.js';
import { endAt, pinEnds } from './end-at.js';

type Options = {
  readonly wiring: Wiring;
  readonly end: EndModel;
};

/** Makes a pin something wires can be dragged from; Delete takes its wires off. */
export const wirable = ({ wiring, end }: Options) => {
  const press = ({ key }: KeyboardEvent) => {
    if (key === 'Delete' || key === 'Backspace') wiring.clear(end);
  };

  return createDirective<HTMLElement>((element) => {
    pinEnds.set(element, end);
    const lifetime = new AbortController();
    let release: (() => void) | undefined;

    const start = (down: PointerEvent) => {
      down.preventDefault();
      element.focus({ preventScroll: true });

      const pointOf = ({ clientX, clientY }: PointerEvent) => {
        const board = element.closest<HTMLElement>('[data-board]')!;
        const { left, top } = board.getBoundingClientRect();
        const scale = scaleOf(board);

        return { x: (clientX - left) / scale, y: (clientY - top) / scale };
      };
      const move = (event: PointerEvent) =>
        wiring.move(pointOf(event), endAt(event.clientX, event.clientY));
      const drop = ({ clientX, clientY }: PointerEvent) => wiring.drop(endAt(clientX, clientY));

      release?.();
      wiring.grab(end, pointOf(down));
      release = followPointer({ move, end: drop, cancel: wiring.cancel });
    };

    const { signal } = lifetime;
    element.addEventListener('pointerdown', start, { signal });
    element.addEventListener('keydown', press, { signal });

    return () => {
      release?.();
      lifetime.abort();
    };
  });
};
