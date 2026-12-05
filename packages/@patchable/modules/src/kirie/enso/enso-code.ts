/*
 * A low pass gate after the old vactrol ones: one level both opens a gentle
 * filter and turns the sound up. It opens at once, and closes more slowly the
 * darker it gets, which is what makes a strike sound like struck wood.
 */
export const ensoCode = `// @in1 In
// @in2 Strike
// @in3 CV
// @p1 Open
// @p2 Decay
// @p3 CV amount
// @out1 Out
// @out2 Level

// How far open the gate stands, from 0 to 1.
let level = 0;
// How many samples of a strike are left.
let hit = 0;
// What the two stages of the filter hold.
let first = 0;
let second = 0;

const rise = 1 - Math.exp(-1 / (0.002 * sampleRate));

// A stage of a one pole low pass.
const pole = (input, held, g) => {
  const step = (input - held) * g;
  const output = held + step;
  return [output, output + step];
};

return () => {
  if (rising(0, inputs[1])) hit = Math.round(0.008 * sampleRate);

  const held = Math.min(1, Math.max(0, p[0] + inputs[2] * p[2]));
  const target = hit > 0 ? 1 : held;
  if (hit > 0) hit -= 1;

  // The tail stretches as the light in the vactrol dies away.
  const fall = 1 - Math.exp(-1 / (Math.max(0.001, p[1]) * (1.6 - level) * sampleRate));
  level += (target - level) * (target > level ? rise : fall);
  if (target === 0 && level < 1e-4) level = 0;

  const hz = Math.min(sampleRate * 0.45, 30 * 600 ** level);
  const g = Math.tan((Math.PI * hz) / sampleRate);
  const G = g / (1 + g);

  // Rounded off a little on the way in, for warmth.
  const input = Math.tanh(inputs[0] * 0.8) / 0.8;
  const one = pole(input, first, G);
  first = one[1];
  const two = pole(one[0], second, G);
  second = two[1];

  out[0] = two[0] * level ** 1.5;
  out[1] = level;
};
`;
