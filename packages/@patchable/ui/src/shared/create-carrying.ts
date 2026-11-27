import { derived, grain } from '@grainular/grains';
import type { Point } from '../layout/point.js';
import type { Guides } from '../snap/snap.js';

/** Something being dragged, and how far from where it lies. */
type Carried = {
  readonly id: string;
  readonly by: Point;
  /** What it has lined up with on the way. */
  readonly guides?: Guides;
};

/**
 * Where things are while one of them is in the hand. The module is only changed
 * on release, so until then this is what everything to do with it follows: a
 * control and its handle, or a node, its pins and its wires.
 */
export const createCarrying = () => {
  const carried = grain<Carried | undefined>(undefined);

  /** A point as it is now: shifted if what it belongs to is being carried. */
  const shift = (owner: string | undefined, { x, y }: Point) => {
    const current = carried();
    if (!current || current.id !== owner) return { x, y };

    return { x: x + current.by.x, y: y + current.by.y };
  };

  return {
    shift,
    guides: (): Guides => carried()?.guides ?? {},
    /** Something to bind to: recomputed whenever what is carried moves. */
    follow: <T>(read: () => T) => derived(carried, read),
    carry: (next: Carried | undefined) => carried.set(next),
  };
};

export type Carrying = ReturnType<typeof createCarrying>;
