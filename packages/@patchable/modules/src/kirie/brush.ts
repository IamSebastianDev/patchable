/*
 * The strokes Kirie's pictures are made of. Everything is worked out from a seed,
 * so that a panel is printed the same every time.
 */

export type Point = readonly [x: number, y: number];

const MODULUS = 2147483647;

/** A repeatable run of numbers, each between the two asked for. */
export const createScatter = (seed: number) => {
  let state = seed;

  return (from = 0, to = 1) => {
    state = (state * 16807) % MODULUS;
    return from + (to - from) * (state / MODULUS);
  };
};

const fixed = (value: number) => value.toFixed(1);

/** A closed shape through the points. */
export const polygon = (points: readonly Point[]) =>
  `M${points.map(([x, y]) => `${fixed(x)} ${fixed(y)}`).join('L')}Z`;

export const dot = (x: number, y: number, radius: number) => {
  const r = fixed(radius);
  const across = fixed(radius * 2);

  return `M${fixed(x - radius)} ${fixed(y)}a${r} ${r} 0 1 0 ${across} 0a${r} ${r} 0 1 0 -${across} 0Z`;
};

/** Points along a curve, which is given from 0 at its start to 1 at its end. */
export const walk = (curve: (t: number) => Point, steps: number) =>
  Array.from({ length: steps + 1 }, (_, step) => curve(step / steps));

type Bend = {
  readonly from: Point;
  readonly pull: Point;
  readonly draw: Point;
  readonly to: Point;
};

/** A cubic curve, as SVG has it, to be walked along. */
export const bezier =
  ({ from, pull, draw, to }: Bend) =>
  (t: number): Point => {
    const rest = 1 - t;
    const at = (axis: 0 | 1) =>
      rest ** 3 * from[axis] +
      3 * rest ** 2 * t * pull[axis] +
      3 * rest * t ** 2 * draw[axis] +
      t ** 3 * to[axis];

    return [at(0), at(1)];
  };

type Stroke = {
  readonly points: readonly Point[];
  readonly width: number;
  /** How much of the width is left at each place along it. */
  readonly press?: (t: number) => number;
};

const swell = (t: number) => Math.sin(Math.PI * t) ** 0.6;

/** The outline of a stroke that swells and tapers, as a brush leaves it. */
export const stroke = ({ points, width, press = swell }: Stroke) => {
  const side = (sign: number) =>
    points.map(([x, y], index): Point => {
      const [fromX, fromY] = points[Math.max(0, index - 1)]!;
      const [toX, toY] = points[Math.min(points.length - 1, index + 1)]!;
      const length = Math.hypot(toX - fromX, toY - fromY) || 1;
      const half = ((width * press(index / (points.length - 1))) / 2) * sign;

      return [x - ((toY - fromY) / length) * half, y + ((toX - fromX) / length) * half];
    });

  return polygon([...side(1), ...side(-1).toReversed()]);
};
