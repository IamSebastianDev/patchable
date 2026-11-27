import { derived, grain } from '@grainular/grains';
import type { Point } from '../layout/point.js';

/** A node being dragged, and how far from where it lies. */
type Carried = {
  readonly id: string;
  readonly by: Point;
};

/** The node a pin belongs to. Control pins, which have no dot, never move. */
export const ownerOf = (pin: string) => (pin.includes('.') ? pin.split('.')[0] : undefined);

/**
 * Where things are while a node is in the hand. The module is only changed on
 * release, so until then this is what the chip, its pins and its wires follow.
 */
export const createCarrying = () => {
  const carried = grain<Carried | undefined>(undefined);

  /** A point as it is now: shifted if the node it belongs to is being carried. */
  const shift = (owner: string | undefined, { x, y }: Point) => {
    const current = carried();
    if (!current || current.id !== owner) return { x, y };

    return { x: x + current.by.x, y: y + current.by.y };
  };

  return {
    shift,
    /** Something to bind to: recomputed whenever the carried node moves. */
    follow: <T>(read: () => T) => derived(carried, read),
    carry: (next: Carried | undefined) => carried.set(next),
  };
};

export type Carrying = ReturnType<typeof createCarrying>;
