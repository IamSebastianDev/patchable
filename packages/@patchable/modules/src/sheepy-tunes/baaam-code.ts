/** The whole kick as one program: its two envelopes, its sine and its drive. */
export const baaamCode = `// @p1 Tune
// @p2 Shape
// @p3 Decay
// @p4 Sweep time
// @p5 Sweep
// @in1 Trigger
// @in2 Gain
// @in3 V/Oct
// @in4 Shape CV
// @in5 Decay CV
// @in6 Button
// @out1 Kick
// @out2 Envelope

// How much of a decay time constant it takes to fall by 60 dB.
const FALL = 6.9;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

return () => {
  const jack = rising(0, inputs[0]);
  const button = rising(1, inputs[5]);
  // A new hit starts the wave over. The level rises from where it was.
  if (jack || button) {
    state.phase = 0;
    state.sweep = 1;
    state.rising = true;
  }

  const decay = clamp(p[2] + inputs[4], 0.02, 8);
  const sweepTime = clamp(p[3], 0.005, 1);

  let level = state.level ?? 0;
  if (state.rising) {
    level += 1 / (0.001 * sampleRate);
    if (level >= 1) {
      level = 1;
      state.rising = false;
    }
  } else {
    level *= Math.exp(-FALL / (decay * sampleRate));
  }
  state.level = level;

  const sweep = (state.sweep ?? 0) * Math.exp(-FALL / (sweepTime * sampleRate));
  state.sweep = sweep;

  // The sweep starts up to six octaves above the tune and falls back to it.
  const octaves = inputs[2] + 6 * p[4] * sweep;
  const hz = Math.min(12000, p[0] * Math.pow(2, octaves));
  const phase = ((state.phase ?? 0) + hz / sampleRate) % 1;
  state.phase = phase;

  // From a sine to nearly a square, by driving it into a soft limit.
  const drive = 0.01 + 12 * Math.pow(clamp(p[1] + inputs[3], 0, 1), 2);
  const wave = Math.tanh(drive * Math.sin(2 * Math.PI * phase)) / Math.tanh(drive);

  // Full unless something is patched to Gain.
  const gain = patched[1] ? clamp(inputs[1], 0, 1) : 1;
  out[0] = wave * level * gain;
  out[1] = level;
};
`;
