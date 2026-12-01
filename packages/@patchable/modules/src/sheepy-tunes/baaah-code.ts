/**
 * The whole oscillator as one program, but for the triangle, which is shaped from
 * its sine outside. FM adds a full octave for each volt, with no depth of its own.
 */
export const baaahCode = `// @p1 Octave
// @p2 Tune
// @p3 Width
// @in1 V/Oct 1
// @in2 V/Oct 2
// @in3 FM
// @in4 Sync
// @in5 PWM
// @out1 Sine
// @out2 Saw
// @out3 Square
// @out4 Even

// C2, the pitch of an 8' organ pipe: the 8' mark with Tune centred.
const BASE = 65.41;

// Rounds off the jumps of a wave, which would otherwise alias.
const blep = (t, dt) => {
  if (t < dt) { const x = t / dt; return x + x - x * x - 1; }
  if (t > 1 - dt) { const x = (t - 1) / dt; return x * x + x + x + 1; }
  return 0;
};
const saw = (t, dt) => 2 * t - 1 - blep(t, dt);

return () => {
  const volts = p[0] + p[1] / 12 + inputs[0] + inputs[1] + inputs[2];
  const dt = Math.min(0.45, (BASE * Math.pow(2, volts)) / sampleRate);

  let phase = ((state.phase ?? 0) + dt) % 1;
  if (rising(0, inputs[3])) phase = 0;
  state.phase = phase;

  const width = Math.min(0.95, Math.max(0.05, p[2] + inputs[4] / 2));
  const sine = Math.cos(2 * Math.PI * phase);

  out[0] = sine;
  out[1] = saw(phase, dt);
  out[2] = (phase < width ? 1 : -1) + blep(phase, dt) - blep((phase - width + 1) % 1, dt);
  // The fundamental, and a saw an octave up for the even harmonics.
  out[3] = 0.6 * sine + 0.4 * saw((phase * 2) % 1, Math.min(0.45, dt * 2));
};
`;
