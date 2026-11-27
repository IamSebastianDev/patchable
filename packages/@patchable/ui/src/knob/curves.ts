type Range = {
  readonly min: number;
  readonly max: number;
};

/**
 * How a knob position (0 to 1) relates to a value, in both directions. `exp`
 * suits frequencies, `square` suits volume.
 */
export const curves = {
  linear: {
    toValue: ({ min, max }: Range, position: number) => min + (max - min) * position,
    toPosition: ({ min, max }: Range, value: number) => (value - min) / (max - min),
  },
  exp: {
    toValue: ({ min, max }: Range, position: number) => min * (max / min) ** position,
    toPosition: ({ min, max }: Range, value: number) => Math.log(value / min) / Math.log(max / min),
  },
  square: {
    toValue: ({ min, max }: Range, position: number) => min + (max - min) * position ** 2,
    toPosition: ({ min, max }: Range, value: number) => Math.sqrt((value - min) / (max - min)),
  },
};
