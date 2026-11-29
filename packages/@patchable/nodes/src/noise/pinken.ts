/** Paul Kellet's filter: leaky sums, each with how much of the white it takes. */
const poles = [
  [0.99886, 0.0555179],
  [0.99332, 0.0750759],
  [0.969, 0.153852],
  [0.8665, 0.3104856],
  [0.55, 0.5329522],
  [-0.7616, -0.016898],
] as const;

/**
 * Turns a loop of white noise into pink, where every octave is as loud as the
 * next, scaled to full. The loop is run through once beforehand, so that its
 * end carries on into its start.
 */
export const pinken = (white: Float32Array) => {
  const sums = poles.map(() => 0);
  let last = 0;

  const filtered = (sample: number) => {
    poles.forEach(([keep, take], index) => {
      sums[index] = sums[index]! * keep + sample * take;
    });
    const pink = sums.reduce((total, sum) => total + sum, sample * 0.5362 + last);
    last = sample * 0.115926;

    return pink;
  };

  white.forEach(filtered);
  const pink = white.map(filtered);
  const loudest = pink.reduce((most, sample) => Math.max(most, Math.abs(sample)), 0);

  return pink.map((sample) => sample / loudest);
};
