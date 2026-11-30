import { grain } from '@grainular/grains';
import type { Point } from '../layout/point.js';
import type { EditedRack } from '../rack/edited-rack.js';
import type { PowerEnd } from './power-end.js';

type Wired = Pick<EditedRack, 'wired' | 'connectPower' | 'disconnectPower'>;

/** A power cable in the hand: one end stays, the other follows the pointer. */
type Drag = {
  readonly from: PowerEnd;
  readonly pointer: Point;
};

/**
 * The rules of wiring power by hand, free of the DOM. A cable runs from a module
 * to a header, and can be started at either. Grabbing a header in use takes hold
 * of the cable that is in it.
 */
export const createPowering = ({ wired, connectPower, disconnectPower }: Wired) => {
  const drag = grain<Drag | undefined>(undefined);

  const grab = (end: PowerEnd, pointer: Point) => {
    const module = 'header' in end ? wired()[end.supply]?.[end.header] : undefined;
    drag.set({ from: module ? { module } : end, pointer });
  };

  const move = (pointer: Point) => {
    const current = drag();
    if (current) drag.set({ ...current, pointer });
  };

  /** Lets go. A module's cable dropped anywhere but a header is pulled out. */
  const drop = (over: PowerEnd | undefined) => {
    const from = drag()?.from;
    drag.set(undefined);
    if (!from) return;

    if ('header' in from) {
      if (over && 'module' in over) connectPower(over.module, from.supply, from.header);
      return;
    }

    if (over && 'header' in over) return connectPower(from.module, over.supply, over.header);
    // Let go where it was picked up, it has not been taken anywhere.
    if (!over || over.module !== from.module) disconnectPower(from.module);
  };

  const cancel = () => drag.set(undefined);

  return { drag, grab, move, drop, cancel };
};

export type Powering = ReturnType<typeof createPowering>;
