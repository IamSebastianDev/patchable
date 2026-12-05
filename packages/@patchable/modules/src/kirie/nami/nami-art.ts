import { bezier } from '../brush/bezier.js';
import { dot } from '../brush/dot.js';
import type { Point } from '../brush/point.js';
import { createScatter } from '../brush/scatter.js';
import { stroke } from '../brush/stroke.js';
import { walk } from '../brush/walk.js';

/*
 * One wave, rising from the foot of the panel and curling over to the left: carved
 * lines of water in it, and hooks of foam along its back.
 */

const scatter = createScatter(7);

/** The back of the wave, from the right edge down to the tip of its curl. */
const back = bezier({ from: [124, 112], pull: [90, 112], draw: [48, 136], to: [43, 180] });

const sea =
  'M124 112C90 112 48 136 43 180C52 164 70 160 79 170C90 183 84 200 68 209C48 220 22 210 -3 224V383H124Z';

const lip = stroke({ points: walk(back, 30), width: 2.6 });

// Lines of water that follow the curl.
const crest = Array.from({ length: 6 }, (_, index) => {
  const k = index + 1;
  const curve = bezier({
    from: [124, 112 + k * 8.5],
    pull: [96 - k, 113 + k * 9],
    draw: [60 + k * 4, 132 + k * 8],
    to: [49 + k * 6.5, 172 + k * 4],
  });

  return stroke({ points: walk(curve, 30), width: 3.4 - k * 0.38 });
});

// And those that run along the swell below it.
const swell = Array.from({ length: 4 }, (_, k) => {
  const curve = bezier({
    from: [-4, 232 + k * 8],
    pull: [28, 218 + k * 11],
    draw: [58, 232 + k * 3],
    to: [96 + k * 7, 200 + k * 9],
  });

  return stroke({ points: walk(curve, 30), width: 3 - k * 0.5 });
});

/** One hook of foam, standing out from the back of the wave and curling after it. */
const hook = (index: number) => {
  const t = index / 11.6;
  const [x, y] = back(t);
  const [aheadX, aheadY] = back(t + 0.02);
  const step = Math.hypot(aheadX - x, aheadY - y);
  const [alongX, alongY] = [(aheadX - x) / step, (aheadY - y) / step];
  const [awayX, awayY] = alongY < 0 ? [alongY, -alongX] : [-alongY, alongX];
  const length = (6 + 8 * t) * scatter(0.85, 1.15);
  const at = (away: number, along: number): Point => [
    x + (awayX * away + alongX * along) * length,
    y + (awayY * away + alongY * along) * length,
  ];

  const claw = stroke({
    points: walk(
      bezier({
        from: at(-0.15, -0.35),
        pull: at(0.9, -0.1),
        draw: at(1.15, 0.75),
        to: at(0.45, 0.95),
      }),
      16,
    ),
    width: length * 0.7,
    press: (along) => (1 - along) ** 0.8,
  });
  const knuckle = dot(...at(0.12, 0.05), length * 0.3);
  const drop = dot(...at(scatter(1.15, 1.5), scatter(0.5, 1.2)), scatter(0.8, 1.7));
  const mist = index % 2 ? dot(...at(scatter(1.5, 1.9), scatter(0, 1)), scatter(0.4, 0.9)) : '';

  return { claw, knuckle, spray: drop + mist };
};

const foam = Array.from({ length: 11 }, (_, index) => hook(index + 1));

export const namiArt = {
  sea,
  claws: foam.map(({ claw }) => claw).join(''),
  knuckles: foam.map(({ knuckle }) => knuckle).join(''),
  spray: foam.map(({ spray }) => spray).join(''),
  lip,
  water: [...crest, ...swell].join(''),
};
