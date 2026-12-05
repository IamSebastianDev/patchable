import { bezier } from '../brush/bezier.js';
import type { Bend } from '../brush/bezier.js';
import { dot } from '../brush/dot.js';
import { ground } from '../brush/ground.js';
import type { Point } from '../brush/point.js';
import { polygon } from '../brush/polygon.js';
import { createScatter } from '../brush/scatter.js';
import { stroke } from '../brush/stroke.js';
import { walk } from '../brush/walk.js';

/*
 * A crane crossing the sun, its neck stretched out to sing and its wings at the
 * two ends of a beat, over reeds and dark water.
 */

const scatter = createScatter(13);

const curve = (bend: Bend) => walk(bezier(bend), 24);

/** A closed shape made of curves, one running on from the next. */
const shape = (...bends: Bend[]) => polygon(bends.flatMap(curve));

/** A flight feather: broad where it leaves the wing, thinning to its tip. */
const feather = (from: Point, to: Point, width: number, droop: number) => {
  const [x, y] = from;
  const [endX, endY] = to;

  return stroke({
    points: curve({
      from,
      pull: [x + (endX - x) * 0.35, y + (endY - y) * 0.2 - droop],
      draw: [x + (endX - x) * 0.7, y + (endY - y) * 0.6 - droop],
      to,
    }),
    width,
    press: (t) => Math.sin(Math.PI * t ** 0.65) ** 0.8,
  });
};

const upperWing = shape(
  { from: [50, 105], pull: [41, 88], draw: [47, 70], to: [67, 66] },
  { from: [67, 66], pull: [82, 68], draw: [87, 84], to: [90, 107] },
);

const lowerWing = shape(
  { from: [54, 111], pull: [54, 124], draw: [62, 132], to: [72, 134] },
  { from: [72, 134], pull: [78, 128], draw: [80, 120], to: [84, 110] },
);

const body = shape(
  { from: [42, 108], pull: [52, 98], draw: [78, 99], to: [94, 110] },
  { from: [94, 110], pull: [76, 119], draw: [54, 119], to: [42, 108] },
);

/** The red that parts the body from its two wings. */
const seams = [
  stroke({
    points: curve({ from: [47, 106], pull: [56, 99], draw: [74, 99], to: [91, 109] }),
    width: 2,
  }),
  stroke({
    points: curve({ from: [47, 111], pull: [58, 119], draw: [76, 118], to: [91, 111] }),
    width: 2,
  }),
].join('');

const primaries = [
  feather([62, 75], [93, 58], 8, 7),
  feather([66, 80], [101, 67], 7.5, 5),
  feather([70, 85], [104, 78], 7, 4),
  feather([74, 91], [102, 89], 6.5, 3),
  feather([79, 98], [98, 99], 5.5, 2),
  feather([56, 124], [80, 150], 7, -3),
  feather([62, 125], [91, 144], 6.5, -3),
  feather([68, 122], [97, 135], 5.5, -2),
].join('');

/** The cuts between the feathers of the wings, and their roots. */
const barbs = [
  feather([55, 96], [68, 76], 1.2, 2),
  feather([62, 99], [74, 82], 1.1, 2),
  feather([70, 101], [80, 91], 1, 1),
  feather([60, 116], [72, 128], 1, -1),
  feather([69, 114], [79, 121], 0.9, -1),
].join('');

const neck = stroke({
  points: curve({ from: [60, 109], pull: [30, 114], draw: [34, 84], to: [15, 83] }),
  width: 7.5,
  press: (t) => Math.min(1, 0.1 + t * 4) * (1 - t * 0.45),
});

const beak = polygon([
  [13, 80.5],
  [-1, 90],
  [14, 85.5],
]);

const tail = [feather([84, 108], [106, 107], 6, 2), feather([84, 110], [102, 113], 4.5, 1)].join(
  '',
);

const legs = [
  stroke({
    points: [
      [88, 111],
      [106, 115],
      [124, 121],
    ],
    width: 1.6,
    press: () => 1,
  }),
  stroke({
    points: [
      [86, 113],
      [102, 120],
      [118, 127],
    ],
    width: 1.4,
    press: () => 1,
  }),
].join('');

/** Reeds standing out of the water between the two knobs. */
const reeds = (
  [
    [44, 215, -5],
    [51, 224, -2],
    [57, 205, 3],
    [66, 218, 5],
    [74, 227, 3],
  ] as const
)
  .map(([x, top, lean]) =>
    stroke({
      points: curve({
        from: [x, 240],
        pull: [x, 230],
        draw: [x + lean * 0.4, top + 6],
        to: [x + lean, top],
      }),
      width: 2.6,
      press: (t) => 1 - t,
    }),
  )
  .join('');

export const tsuruArt = {
  wings: upperWing + lowerWing,
  primaries,
  body,
  seams,
  barbs,
  neck: neck + dot(15, 83.5, 4.6) + beak,
  crown: dot(16.5, 79.6, 2.7),
  tail: tail + legs,
  reeds,
  water: ground({ scatter, top: () => 236, rough: 1.4 }),
};
