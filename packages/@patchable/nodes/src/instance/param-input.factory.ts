/** A `param` input: a number sets its base value, a signal adds on top of it. */
export const paramInput = (param: AudioParam) => ({
  set: (value: number | string) => {
    param.value = Number(value);
  },
  glide: (value: number, time: number) => {
    // About 95% of the way after three time constants: fast, yet free of clicks.
    param.setTargetAtTime(value, time, 0.015);
  },
  connect: (source: AudioNode) => {
    source.connect(param);
  },
});
