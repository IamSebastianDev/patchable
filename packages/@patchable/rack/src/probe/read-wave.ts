/** Cycles it takes in one window for a signal to count as a wave: some 25 a second. */
const CYCLES = 4;
/** How many cycles of one are shown. */
const SHOWN = 3;
/** How far a cycle may be from the one before and still count as alike, as a share. */
const SLACK = 0.1;

/** Where the signal rises through its middle, having first been well below it. */
const risings = (samples: Float32Array, middle: number, margin: number) => {
  const found: number[] = [];
  let armed = false;

  samples.forEach((sample, index) => {
    if (sample < middle - margin) armed = true;
    if (!armed || sample < middle) return;

    // Between two samples, so that a high note is measured closely too.
    const before = samples[index - 1]!;
    found.push(index - (sample - middle) / (sample - before));
    armed = false;
  });

  return found;
};

/**
 * The stretch of a window worth showing where it holds a wave, starting on a
 * rise so that it stands still, or nothing where the signal is slower than that.
 */
export const readWave = (samples: Float32Array, sampleRate: number) => {
  const low = samples.reduce((found, sample) => Math.min(found, sample), Infinity);
  const high = samples.reduce((found, sample) => Math.max(found, sample), -Infinity);
  if (high - low < 0.001) return undefined;

  const rises = risings(samples, (low + high) / 2, (high - low) * 0.1);
  if (rises.length <= CYCLES) return undefined;

  const periods = rises.slice(1).map((rise, index) => rise - rises[index]!);
  // Each against its neighbour, so that a pitch being swept still has one.
  const alike = periods
    .slice(1)
    .every((period, index) => Math.abs(period - periods[index]!) <= periods[index]! * SLACK + 2);
  const period = (rises.at(-1)! - rises[0]!) / periods.length;

  const start = Math.floor(rises[0]!);
  const length = alike ? Math.round(period * SHOWN) : samples.length / 4;

  return {
    shown: samples.subarray(start, start + length),
    peak: Math.max(-low, high),
    hertz: alike ? sampleRate / period : undefined,
  };
};
