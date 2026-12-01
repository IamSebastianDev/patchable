/** The whole snare as one program: a drum head of two sines, and its wires of noise. */
export const baaamSnrCode = `// @p1 Tune
// @p2 Snap
// @p3 Decay
// @p4 Body
// @p5 Tone
// @in1 Trigger
// @in2 Gain
// @in3 V/Oct
// @in4 Snap CV
// @in5 Decay CV
// @in6 Button
// @out1 Snare
// @out2 Envelope

// How much of a decay time constant it takes to fall by 60 dB.
const FALL = 6.9;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const fall = (level, time) => level * Math.exp(-FALL / (time * sampleRate));

return () => {
  const jack = rising(0, inputs[0]);
  const button = rising(1, inputs[5]);
  if (jack || button) {
    state.phase = 0;
    state.over = 0;
    state.body = 1;
    state.noise = 1;
    state.sweep = 1;
  }

  state.body = fall(state.body ?? 0, clamp(p[3], 0.02, 2));
  state.noise = fall(state.noise ?? 0, clamp(p[2] + inputs[4], 0.02, 4));
  state.sweep = fall(state.sweep ?? 0, 0.03);

  // The head is two modes, struck a little sharp.
  const hz = Math.min(8000, p[0] * Math.pow(2, inputs[2]) * (1 + 0.6 * state.sweep));
  state.phase = ((state.phase ?? 0) + hz / sampleRate) % 1;
  state.over = ((state.over ?? 0) + (hz * 1.59) / sampleRate) % 1;
  const head =
    0.7 * Math.sin(2 * Math.PI * state.phase) + 0.3 * Math.sin(2 * Math.PI * state.over);

  // Noise with its lows, and then its very top, taken away: higher as Tone opens.
  const white = Math.random() * 2 - 1;
  const tone = clamp(p[4], 0, 1);
  const low = 1 - Math.exp((-2 * Math.PI * (500 + 4000 * tone)) / sampleRate);
  const high = 1 - Math.exp((-2 * Math.PI * (5000 + 11000 * tone)) / sampleRate);
  state.low = (state.low ?? 0) + low * (white - (state.low ?? 0));
  state.top = (state.top ?? 0) + high * (white - state.low - (state.top ?? 0));

  const snap = clamp(p[1] + inputs[3], 0, 1);
  const mix = (1 - snap) * head * state.body + snap * 1.4 * state.top * state.noise;

  const gain = patched[1] ? clamp(inputs[1], 0, 1) : 1;
  out[0] = Math.tanh(1.5 * mix) * gain;
  out[1] = Math.max(state.body, state.noise);
};
`;
