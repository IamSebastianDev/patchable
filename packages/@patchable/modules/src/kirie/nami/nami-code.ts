/*
 * One slow oscillator whose shape is turned from a sine through a triangle and a
 * ramp to a square. All four start at zero on the way up, so that turning the
 * shape never moves the beat, and the square has its corners rounded off.
 */
export const namiCode = `// @in1 Rate CV
// @in2 Reset
// @p1 Rate
// @p2 Shape
// @p3 CV amount
// @out1 Bipolar
// @out2 Unipolar

// How far through a turn the wave is, from 0 to 1.
let phase = 0;

const waves = [
  (at) => Math.sin(2 * Math.PI * at),
  (at) => 1 - 4 * Math.abs(((at + 0.25) % 1) - 0.5),
  (at) => 2 * ((at + 0.5) % 1) - 1,
  (at) => Math.tanh(6 * Math.sin(2 * Math.PI * at)) / Math.tanh(6),
];

return () => {
  if (rising(0, inputs[1])) phase = 0;

  const shape = Math.min(1, Math.max(0, p[1])) * (waves.length - 1);
  const from = Math.min(waves.length - 2, Math.floor(shape));
  const mix = shape - from;
  const wave = waves[from](phase) * (1 - mix) + waves[from + 1](phase) * mix;

  out[0] = wave;
  out[1] = (wave + 1) / 2;

  // At full amount each 1 of CV is four octaves.
  const hz = Math.min(1000, p[0] * 2 ** (inputs[0] * p[2] * 4));
  phase = (phase + hz / sampleRate) % 1;
};
`;
