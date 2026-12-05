import { bezier } from '../brush/bezier.js';
import { ground } from '../brush/ground.js';
import type { Point } from '../brush/point.js';
import { createScatter } from '../brush/scatter.js';
import { stroke } from '../brush/stroke.js';
import { walk } from '../brush/walk.js';

/*
 * A full moon with drifts of cloud across its foot, and below it dark water with
 * the light lying on it.
 */

const scatter = createScatter(3);

/** A long drift of cloud. */
const drift = (from: Point, pull: Point, draw: Point, to: Point, width: number) =>
  stroke({ points: walk(bezier({ from, pull, draw, to }), 30), width });

const clouds = [
  drift([-6, 103], [14, 99], [34, 109], [68, 105], 7),
  drift([6, 112], [22, 113], [34, 110], [50, 113], 3),
  drift([52, 118], [78, 113], [102, 122], [126, 116], 6),
  drift([74, 88], [88, 86], [104, 91], [122, 88], 3.5),
].join('');

/** The light on the water: short strokes, narrowing as they come nearer. */
const light = (
  [
    [252, 44],
    [258, 30],
    [265, 18],
    [271, 8],
  ] as const
)
  .map(([y, wide]) => {
    const middle = 60 + scatter(-3, 3);

    return stroke({
      points: [
        [middle - wide / 2, y],
        [middle, y + 0.6],
        [middle + wide / 2, y],
      ],
      width: 1.5,
    });
  })
  .join('');

export const tsukiArt = {
  clouds,
  water: ground({ scatter, top: () => 244, rough: 1.2 }),
  light,
};
