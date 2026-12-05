import { bezier } from '../brush/bezier.js';
import { ground } from '../brush/ground.js';
import type { Point } from '../brush/point.js';
import { createScatter } from '../brush/scatter.js';
import { stroke } from '../brush/stroke.js';
import { walk } from '../brush/walk.js';

/*
 * A pine reaching in from the right, its needles in fans, over a dark hill that
 * the jacks stand in.
 */

const scatter = createScatter(7);

const NEEDLES = 23;

/** A fan of needles around its foot, and the dense of it. */
const fan = (x: number, y: number, radius: number) => {
  const needles = Array.from({ length: NEEDLES }, (_, index) => {
    const angle = Math.PI + (index / (NEEDLES - 1)) * Math.PI;
    const length = radius * scatter(0.8, 1.08);
    const reach = (part: number): Point => [
      x + Math.cos(angle) * length * part,
      y + Math.sin(angle) * length * part * 0.62,
    ];
    const [tipX, tipY] = reach(1);

    return stroke({
      points: [[x, y], reach(0.55), [tipX, tipY + 2]],
      width: 2.1,
      press: (t) => 1 - t * 0.9,
    });
  }).join('');

  const at = (across: number, down: number) =>
    `${(x + radius * across).toFixed(1)} ${(y + down).toFixed(1)}`;
  const pad = `M${at(-0.75, 0)}Q${at(0, -radius * 0.55)} ${at(0.75, 0)}Q${at(0, 4)} ${at(-0.75, 0)}Z`;

  return { needles, pad };
};

const fans = [
  fan(34, 68, 25),
  fan(67, 72, 21),
  fan(99, 87, 24),
  fan(15, 99, 15),
  fan(78, 116, 19),
  fan(112, 120, 17),
];

/** A branch, thinning towards its end. */
const limb = (from: Point, pull: Point, draw: Point, to: Point, width: number) =>
  stroke({
    points: walk(bezier({ from, pull, draw, to }), 30),
    width,
    press: (t) => 1 - t * 0.75,
  });

const limbs = [
  limb([128, 150], [112, 128], [126, 92], [66, 73], 15),
  limb([104, 90], [80, 62], [56, 78], [30, 66], 8),
  limb([116, 118], [96, 108], [96, 122], [76, 116], 5),
  limb([40, 70], [28, 76], [22, 92], [12, 96], 4),
].join('');

export const matsuArt = {
  limbs,
  needles: fans.map(({ needles }) => needles).join(''),
  pads: fans.map(({ pad }) => pad).join(''),
  hill: ground({ scatter, top: (x) => 270 - 9 * Math.sin((x + 20) / 34), rough: 2 }),
  /** Light on the bark: a line to be drawn, not a shape to be filled. */
  bark: 'M122 138C116 128 119 112 108 100M101 87C90 79 82 80 74 76',
};
