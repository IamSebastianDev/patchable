import { createScatter, dot, type Point, polygon, stroke, walk } from '../brush.js';

/*
 * One dry brush circle, left open where the brush ran out, over a band of
 * vermilion that the jacks stand in.
 */

const scatter = createScatter(7);

/** Part of a circle that a hand drew, about where the Open knob sits. */
const arc = (radius: number, from: number, to: number) =>
  walk((t): Point => {
    const angle = from + (to - from) * t;
    const wavering = radius + Math.sin(angle * 3) * 1.4;

    return [58 + Math.cos(angle) * wavering, 134 + Math.sin(angle) * wavering * 0.98];
  }, 70);

/** Set down hard, then lifted away over the second half. */
const press = (t: number) => {
  if (t < 0.06) return 0.6 + t * 7;
  if (t < 0.55) return 1.02 - t * 0.2;
  return Math.max(0, 0.91 - (t - 0.55) * 1.9);
};

const body = arc(43, 2.1, 7.5);

const circle = stroke({ points: body, width: 17, press });
const start = dot(...body[1]!, 8.3);

// The hairs of the brush that part from it, and the gaps they leave in it.
const bristles = Array.from({ length: 17 }, () => {
  const radius = 43 + scatter(-8.5, 8.5);
  const from = 2.1 + scatter(1.4, 3.4);

  return stroke({ points: arc(radius, from, from + scatter(1, 2.4)), width: scatter(0.5, 1.8) });
}).join('');

const gaps = Array.from({ length: 8 }, () => {
  const radius = 43 + scatter(-6, 6);
  const from = 3.2 + scatter(0, 1.5);

  return stroke({ points: arc(radius, from, 5.4 + scatter(0, 1.6)), width: scatter(0.4, 1) });
}).join('');

const splashes = Array.from({ length: 24 }, () =>
  dot(scatter(4, 40), scatter(160, 200), scatter(0.3, 1.1) ** 1.6),
).join('');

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

export const ensoArt = { circle, start, bristles, gaps, splashes, band, sweeps };
