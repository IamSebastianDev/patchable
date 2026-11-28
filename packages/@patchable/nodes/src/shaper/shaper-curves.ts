/**
 * How far from zero each curve is drawn: beyond it, it stays as at its end. A
 * fold goes on turning, so it is drawn much further.
 */
export const REACH = { clip: 4, soft: 4, fold: 64, rectify: 4, step: 4 } as const;
/** Odd, so that zero has a point of its own. */
const POINTS = 8193;

const shapes = {
  clip: (x: number) => Math.min(1, Math.max(-1, x)),
  soft: (x: number) => Math.tanh(x),
  fold: (x: number) => (2 / Math.PI) * Math.asin(Math.sin((Math.PI / 2) * x)),
  rectify: (x: number) => Math.min(1, Math.abs(x)),
  step: (x: number) => Number(x > 0),
};

export type Curve = keyof typeof shapes;

/** A shape as the table a wave shaper reads, from `-REACH` to `REACH`. */
export const curveOf = (name: Curve) =>
  Float32Array.from({ length: POINTS }, (_, index) =>
    shapes[name](((index / (POINTS - 1)) * 2 - 1) * REACH[name]),
  );
