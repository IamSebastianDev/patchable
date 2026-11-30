import type { Point } from '../layout/point.js';

/** How far a cable's droop is from where it rests, and how fast it is moving. */
export type Swing = Point & { readonly vx: number; readonly vy: number };

export const still: Swing = { x: 0, y: 0, vx: 0, vy: 0 };

/** A spring of about two swings a second, which dies down in a couple of seconds. */
const STIFFNESS = 144;
const DAMPING = 4.8;

/** A pointer that jumps is not to fling the cable across the rack. */
const REACH = 60;

/** Slower and closer than this, there is nothing left to see. */
const NEAR = 0.3;
const SLOW = 3;

/** Taken in parts, so that a slow frame does not make the spring run away. */
const PARTS = 4;

const within = (value: number) => Math.max(-REACH, Math.min(REACH, value));

/** The ends moved the resting place, while the droop itself stayed where it was. */
export const shove = (swing: Swing, from: Point, to: Point): Swing => ({
  ...swing,
  x: within(swing.x - (to.x - from.x)),
  y: within(swing.y - (to.y - from.y)),
});

const step = ({ x, y, vx, vy }: Swing, seconds: number): Swing => {
  const nextVx = vx - (STIFFNESS * x + DAMPING * vx) * seconds;
  const nextVy = vy - (STIFFNESS * y + DAMPING * vy) * seconds;

  return { x: x + nextVx * seconds, y: y + nextVy * seconds, vx: nextVx, vy: nextVy };
};

/** The swing after some time, which is exactly `still` once it has died down. */
export const settle = (swing: Swing, seconds: number) => {
  const next = Array.from({ length: PARTS }).reduce<Swing>(
    (current) => step(current, seconds / PARTS),
    swing,
  );
  const rests = Math.hypot(next.x, next.y) < NEAR && Math.hypot(next.vx, next.vy) < SLOW;

  return rests ? still : next;
};
