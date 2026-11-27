/** Rising zero crossings, which over one second is the frequency in Hz. */
export const cycles = (samples: Float32Array) =>
  samples.filter((sample, index) => index > 0 && samples[index - 1]! < 0 && sample >= 0).length;
