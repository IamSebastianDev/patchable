/** The loudest anything leaves, as a share of full level. */
export const CEILING = 0.95;
/** Up to here a signal passes as it is; above, it is rounded off towards the ceiling. */
const KNEE = 0.8;
/** How far beyond full level the curve is drawn: past it, it stays as at its end. */
export const REACH = 4;
/** Odd, so that zero has a point of its own. */
const POINTS = 8193;

const limit = (level: number) => {
  const size = Math.abs(level);
  if (size <= KNEE) return level;

  const room = CEILING - KNEE;

  return Math.sign(level) * (KNEE + room * Math.tanh((size - KNEE) / room));
};

/** The table a wave shaper reads, from `-REACH` to `REACH`. */
export const ceilingCurve = () =>
  Float32Array.from({ length: POINTS }, (_, index) =>
    limit(((index / (POINTS - 1)) * 2 - 1) * REACH),
  );
