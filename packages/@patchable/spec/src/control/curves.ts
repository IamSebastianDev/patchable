type Bounds = {
  readonly min: number;
  readonly max: number;
};

/**
 * How a knob position (0 to 1) relates to a value, in both directions. `exp`
 * suits frequencies, `square` suits volume.
 */
export const curves = {
  linear: {
    toValue: ({ min, max }: Bounds, position: number) => min + (max - min) * position,
    toPosition: ({ min, max }: Bounds, value: number) => (value - min) / (max - min),
  },
  exp: {
    toValue: ({ min, max }: Bounds, position: number) => min * (max / min) ** position,
    toPosition: ({ min, max }: Bounds, value: number) =>
      Math.log(value / min) / Math.log(max / min),
  },
  square: {
    toValue: ({ min, max }: Bounds, position: number) => min + (max - min) * position ** 2,
    toPosition: ({ min, max }: Bounds, value: number) => Math.sqrt((value - min) / (max - min)),
  },
};
