import { createDirective } from '@grainular/nord';
import { followPointer } from '../shared/follow-pointer.js';
import { scaleOf } from '../shared/scale-of.js';
import type { Wiring } from './create-wiring.js';
import { endpointAt } from './endpoint-at.js';

type Options = {
  readonly wiring: Wiring;
  readonly name: string;
};

/** Makes a pin something wires can be dragged from; Delete takes its wires off. */
export const wirable = ({ wiring, name }: Options) => {
  const press = ({ key }: KeyboardEvent) => {
    if (key === 'Delete' || key === 'Backspace') wiring.clear(name);
  };

  return createDirective<HTMLElement>((element) => {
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
        wiring.move(pointOf(event), endpointAt(event.clientX, event.clientY));
      const end = ({ clientX, clientY }: PointerEvent) => wiring.drop(endpointAt(clientX, clientY));

      release?.();
      wiring.grab(name, pointOf(down));
      release = followPointer({ move, end, cancel: wiring.cancel });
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
