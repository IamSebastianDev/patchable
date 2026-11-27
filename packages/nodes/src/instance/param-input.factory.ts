/** A `param` input: a number sets its base value, a signal adds on top of it. */
export const paramInput = (param: AudioParam) => ({
  set: (value: number | string) => {
    param.value = Number(value);
  },
  connect: (source: AudioNode) => {
    source.connect(param);
  },
});
