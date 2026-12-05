import { bezier } from '../brush/bezier.js';
import { ground } from '../brush/ground.js';
import type { Point } from '../brush/point.js';
import { polygon } from '../brush/polygon.js';
import { createScatter } from '../brush/scatter.js';
import { stroke } from '../brush/stroke.js';
import { walk } from '../brush/walk.js';

/*
 * A bamboo cane up the middle, parting the two channels, its leaves hanging
 * before the moon, and the dark earth it grows from.
 */

const scatter = createScatter(5);

const MIDDLE = 60;

/** One length of cane between two joints, a little drawn in at its waist. */
const length = (top: number, foot: number) => {
  const waist = (top + foot) / 2;

  return polygon([
    [MIDDLE - 6, top],
    [MIDDLE + 6, top],
    [MIDDLE + 4.6, waist],
    [MIDDLE + 6, foot],
    [MIDDLE - 6, foot],
    [MIDDLE - 4.6, waist],
  ]);
};

/** The ring of a joint, wider than the cane. */
const joint = (y: number) =>
  stroke({
    points: [
      [MIDDLE - 9, y - 0.5],
      [MIDDLE, y + 0.8],
      [MIDDLE + 9, y - 0.5],
    ],
    width: 3,
    press: (t) => 0.5 + 0.5 * Math.sin(Math.PI * t),
  });

const cane = [length(56, 95), length(101, 150), length(156, 202), length(208, 244)].join('');
const joints = [98, 153, 205].map(joint).join('');

/** The light down one side of the cane. */
const shine = (
  [
    [59, 92],
    [105, 146],
    [160, 198],
    [212, 232],
  ] as const
)
  .map(([top, foot]) =>
    stroke({
      points: [
        [MIDDLE - 2.4, top],
        [MIDDLE - 1.8, (top + foot) / 2],
        [MIDDLE - 2.4, foot],
      ],
      width: 1.2,
    }),
  )
  .join('');

/** A leaf from its stalk to its point, sagging on the way. */
const leaf = (from: Point, to: Point, width: number) => {
  const [x, y] = from;
  const [endX, endY] = to;
  const curve = bezier({
    from,
    pull: [x + (endX - x) * 0.3, y - 4],
    draw: [x + (endX - x) * 0.75, y + (endY - y) * 0.4],
    to,
  });

  return stroke({
    points: walk(curve, 24),
    width,
    press: (t) => Math.sin(Math.PI * t ** 0.7) ** 0.9,
  });
};

const leaves = [
  leaf([55, 98], [13, 112], 8),
  leaf([50, 96], [20, 80], 7),
  leaf([48, 96], [28, 62], 5.5),
  leaf([52, 98], [37, 124], 6),
  leaf([65, 98], [96, 108], 7),
  leaf([68, 96], [88, 78], 5),
  leaf([55, 154], [44, 179], 4.5),
  leaf([65, 153], [77, 135], 4),
  leaf([65, 205], [77, 226], 4.5),
].join('');

export const takeArt = {
  cane,
  joints,
  shine,
  leaves,
  earth: ground({ scatter, top: (x) => 235 - 3 * Math.cos((x - 60) / 17), rough: 1.5 }),
};
