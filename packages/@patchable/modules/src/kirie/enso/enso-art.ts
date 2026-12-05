import { createScatter, type Point, polygon, stroke, walk } from '../brush.js';

/* A band of ground that the jacks stand in, swept by a dry brush along its top. */

const scatter = createScatter(7);

/** The ragged upper edge of the band. */
const edge = Array.from({ length: 43 }, (_, index): Point => {
  const x = -3 + index * 3;
  return [x, 279 + scatter(-2.5, 2.5) - 5 * Math.sin(x / 40)];
});

const band = polygon([...edge, [124, 383], [-3, 383]]);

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
