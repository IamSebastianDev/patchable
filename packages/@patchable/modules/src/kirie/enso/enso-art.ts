import { ground } from '../brush/ground.js';
import type { Point } from '../brush/point.js';
import { createScatter } from '../brush/scatter.js';
import { stroke } from '../brush/stroke.js';
import { walk } from '../brush/walk.js';

/* A band of ground that the jacks stand in, swept by a dry brush along its top. */

const scatter = createScatter(7);

const band = ground({
  scatter,
  top: (x) => 279 - 5 * Math.sin(x / 40),
  rough: 2.5,
  step: 3,
});

const sweeps = Array.from({ length: 16 }, () => {
  const x = scatter(30, 90);
  const y = scatter(262, 276);
  const length = scatter(35, 60);

  return stroke({
    points: walk((t): Point => [x + length * t, y - 12 * t * (1 - t) - 2 * t * t], 14),
    width: scatter(0.4, 1.6),
  });
}).join('');

export const ensoArt = { band, sweeps };
