const MODULUS = 2147483647;

/**
 * A repeatable run of numbers, each between the two asked for. Everything on a
 * Kirie panel is worked out from a seed, so that it is printed the same every time.
 */
export const createScatter = (seed: number) => {
  let state = seed;

  return (from = 0, to = 1) => {
    state = (state * 16807) % MODULUS;
    return from + (to - from) * (state / MODULUS);
  };
};

export type Scatter = ReturnType<typeof createScatter>;
