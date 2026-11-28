import { createDirective } from '@grainular/nord';
import { onPress } from '../shared/on-press.js';
import { pointOnRail } from '../shared/point-on-rail.js';
import type { Powering } from './create-powering.js';
import type { PowerEnd } from './power-end.js';

type Options = {
  readonly powering: Powering;
  readonly end: PowerEnd;
};

/** The end of a power cable under a point on screen, if there is one. */
const endAt = ({ clientX, clientY }: PointerEvent): PowerEnd | undefined => {
  const found = document.elementFromPoint(clientX, clientY);
  const { powerModule, powerSupply, powerHeader } =
    found?.closest<HTMLElement>('[data-power-end]')?.dataset ?? {};
  if (powerModule) return { module: powerModule };

  return powerSupply && powerHeader
    ? { supply: powerSupply, header: Number(powerHeader) }
    : undefined;
};

/** Makes a header something a power cable can be dragged from. */
export const powerable = ({ powering, end }: Options) =>
  createDirective<HTMLElement>((header) => {
    const pointOf = (event: PointerEvent) => pointOnRail(header, event);

    const grab = (down: PointerEvent) => {
      down.preventDefault();
      powering.grab(end, pointOf(down));

      return {
        move: (next: PointerEvent) => powering.move(pointOf(next)),
        end: (up: PointerEvent) => powering.drop(endAt(up)),
        cancel: powering.cancel,
      };
    };

    return onPress(header, { press: grab });
  });
