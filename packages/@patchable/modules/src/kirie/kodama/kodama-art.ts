import type { Point } from '../brush/point.js';
import { polygon } from '../brush/polygon.js';
import { createScatter } from '../brush/scatter.js';
import { stroke } from '../brush/stroke.js';

/*
 * A mountain answering itself: one ridge, said again and again below, each time
 * louder in ink, until the last is solid black.
 */

const scatter = createScatter(11);

/** The line of the mountains, from left to right, as heights above their foot. */
const SKYLINE: readonly Point[] = [
  [-4, 4],
  [14, 13],
  [24, 10],
  [43, 28],
  [52, 22],
  [66, 30],
  [86, 9],
  [97, 14],
  [124, 2],
];

/** The skyline stood at a height, shifted along, and roughened as a cut is. */
const ridge = (foot: number, shift: number) =>
  SKYLINE.flatMap(([x, height], index): Point[] => {
    const here: Point = [x + (x < 0 || x > 120 ? 0 : shift), foot - height];
    const next = SKYLINE[index + 1];
    if (!next) return [here];

    const between: Point = [
      (here[0] + next[0] + shift) / 2,
      foot - (height + next[1]) / 2 + scatter(-1.8, 1.8),
    ];

    return [here, between];
  });

/** Paper below a ridge, so that what is behind it is hidden. */
const below = (points: readonly Point[]) => polygon([...points, [124, 383], [-4, 383]]);

const far = ridge(193, 6);
const middle = ridge(206, -5);
const near = ridge(219, 3);
const front = ridge(233, -2);

const edge = (points: readonly Point[], width: number) =>
  stroke({ points, width, press: (t) => 0.45 + 0.55 * Math.sin(Math.PI * t) });

/** Cuts running down from the front ridge, where the light falls on it. */
const cuts = front
  .filter((_, index) => index % 2 === 0)
  .slice(1, -1)
  // The face below the summit is left dark, for the lamp.
  .filter(([x]) => Math.abs(x - 60) > 14)
  .map(([x, y]) => {
    const length = scatter(8, 15);

    return stroke({
      points: [
        [x, y + 2.5],
        [x + length * 0.35, y + 2.5 + length * 0.5],
        [x + length * 0.8, y + 2.5 + length * 0.75],
      ],
      width: 1.5,
      press: (t) => 1 - t,
    });
  })
  .join('');

export const kodamaArt = {
  far_paper: below(far),
  far_edge: edge(far, 1.4),
  middle_paper: below(middle),
  middle_edge: edge(middle, 3),
  near_paper: below(near),
  near_edge: edge(near, 5.5),
  front: below(front),
  cuts,
};
