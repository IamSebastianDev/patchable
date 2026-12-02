/** Two independent control sources. They reach a parameter only through a cable. */
export const halosMotionCode = `// @in1 Left input
// @in2 Right input
// @p1 Rate
// @out1 Drift
// @out2 Envelope
let phase = 0;
let other = 0.23;
let envelope = 0;
const attack = 1 - Math.exp(-1 / (0.02 * sampleRate));
const release = 1 - Math.exp(-1 / (1.5 * sampleRate));

return () => {
  phase = (phase + p[0] / sampleRate) % 1;
  other = (other + p[0] * 0.61803398875 / sampleRate) % 1;
  out[0] = (Math.sin(phase * Math.PI * 2) + Math.sin(other * Math.PI * 2) * 0.45) / 1.45;
  const level = Math.min(1, Math.max(Math.abs(inputs[0]), Math.abs(inputs[1])));
  envelope += (level - envelope) * (level > envelope ? attack : release);
  out[1] = envelope;
};
`;
