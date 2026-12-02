/** Width belongs to the wet field; the dry stereo signal stays untouched. */
export const halosMixCode = `// @in1 Dry left
// @in2 Dry right
// @in3 Wet left
// @in4 Wet right
// @in5 Mix CV
// @p1 Mix
// @p2 Width
// @out1 Left
// @out2 Right
let mix;
let width;
const ease = 1 - Math.exp(-4.6 / (0.02 * sampleRate));

return () => {
  const target = Math.min(1, Math.max(0, p[0] + inputs[4] * 0.25));
  mix ??= target;
  width ??= p[1];
  mix += (target - mix) * ease;
  width += (p[1] - width) * ease;
  const mid = (inputs[2] + inputs[3]) * 0.5;
  const side = (inputs[2] - inputs[3]) * 0.5 * width;
  out[0] = inputs[0] * (1 - mix) + (mid + side) * mix;
  out[1] = inputs[1] * (1 - mix) + (mid - side) * mix;
};
`;
