import { grain, type Grain } from '@grainular/grains';
import { createDirective } from '@grainular/nord';
import type { Point } from '../layout/point.js';
import { prefersStill } from '../shared/prefers-still.js';
import type { Ends } from './ends.js';
import { sagOf } from './sag-of.js';
import { settle, shove, still, type Swing } from './spring.js';

/** The longest a frame counts for, so that a tab left behind does not jolt. */
const LONGEST = 1 / 30;

/** Where the droop of a cable between two ends comes to rest. */
const restOf = ({ a, b }: Ends): Point => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2 + sagOf(a, b),
});

/**
 * The swing of one cable: its droop lags behind as its ends move, and settles.
 * `drift` is how far off it is, for as long as `swings` is on the page. `from` is
 * a swing to carry on with.
 */
export const createSwing = (ends: Grain<Ends | undefined>, from: Swing = still) => {
  const first = ends();
  let swing = from;
  let rest = first && restOf(first);
  let gone = !first;
  const drift = grain<Point>(from);

  const swings = createDirective<SVGElement>(() => {
    let frame: number | undefined;
    let last = 0;

    const halt = () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = undefined;
    };

    const tick = (now: number) => {
      swing = settle(swing, Math.min(Math.max(0, now - last) / 1000, LONGEST));
      last = now;
      drift.set(swing);
      frame = swing === still ? undefined : requestAnimationFrame(tick);
    };

    const run = () => {
      if (frame !== undefined || swing === still) return;

      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const follow = (next: Ends | undefined) => {
      if (!next) {
        gone = true;
        return halt();
      }

      // A cable taken up anew hangs still; one that moved is left behind.
      const to = restOf(next);
      swing = gone || !rest || prefersStill() ? still : shove(swing, rest, to);
      rest = to;
      gone = false;
      drift.set(swing);
      run();
    };

    const stop = ends.subscribe(follow);
    run();

    return () => {
      stop();
      halt();
    };
  });

  /**
   * The swing to hand on to a cable that takes this one's place, between the
   * same two points: one let go of onto a jack goes on swinging.
   */
  const handOn = (next: Ends | undefined) => {
    const to = next && restOf(next);
    const same = to && rest && Math.hypot(to.x - rest.x, to.y - rest.y) < 1;

    return same ? swing : still;
  };

  return { drift, swings, handOn };
};
