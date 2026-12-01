/** One transport for all four channels; a patched silent clock is still a clock. */
export const iterRetisTransport = `// @in1 Clock
// @in2 Reset
// @in3 Step
// @out1 Position
// @out2 Gate
// @out3 Beat
// @out4 Loop
const pulseLength = Math.round(sampleRate * 0.01);
let position = -1;
let remaining = 0;

return () => {
  const clock = rising(0, inputs[0]);
  const reset = rising(1, inputs[1]);
  const step = rising(2, inputs[2]);
  const advance = patched[0] ? clock : step;

  // Reset wins over a simultaneous pulse. The next pulse plays step one.
  if (reset) {
    position = -1;
    remaining = 0;
  }
  if (!reset && advance) {
    position = (position + 1) % 16;
    remaining = pulseLength;
  }

  const gate = position >= 0 && (patched[0] ? inputs[0] > 0.5 : remaining > 0);
  if (remaining > 0) remaining -= 1;

  out[0] = position / 16;
  out[1] = Number(gate);
  out[2] = Number(gate && position % 4 === 0);
  out[3] = Number(gate && position === 0);
};
`;
