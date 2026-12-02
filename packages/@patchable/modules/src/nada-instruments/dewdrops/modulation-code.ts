/** Four independent attenurandomizers, sampled with the grain that uses them. */
export const modulationCode = `// @in1 Grain
// @in2 Time CV
// @in3 Size CV
// @in4 Shape CV
// @in5 Pitch CV
// @in6 Audio L (connection detection)
// @in7 Audio R (connection detection)
// @p1 Time
// @p2 Size
// @p3 Shape
// @p4 Pitch (semitones)
// @p5 Time amount
// @p6 Size amount
// @p7 Shape amount
// @p8 Pitch amount
// @out1 Time
// @out2 Duration (signed seconds; zero is delay)
// @out3 Shape
// @out4 Pitch (octaves)
const held = [0, 0.1, 0.5, 0];
const slow = [0, 0, 0, 0];
const target = [0, 0, 0, 0];
const within = (value) => Math.max(0, Math.min(1, value));
const peaky = () => (Math.random() + Math.random() + Math.random() + Math.random() + Math.random() + Math.random() - 3) / 3;
let first = true;
let wasDelay = false;
let until = 0;
let absent = 0;

return () => {
  const delay = p[1] >= 0.999;
  absent = !patched[5] && !patched[6] ? absent + 1 : 0;
  const synth = absent >= sampleRate * 10;
  const hit = rising(0, inputs[0]);
  until -= 1;
  if (until <= 0) {
    until = sampleRate * 2;
    for (let n = 0; n < 4; n += 1) target[n] = Math.random() * 2 - 1;
  }
  if (delay) {
    for (let n = 0; n < 4; n += 1) slow[n] += (target[n] - slow[n]) / sampleRate;
  }

  if (first || hit || delay || wasDelay !== delay) {
    const values = [p[0], p[1], p[2], p[3] / 12 + (synth ? inputs[4] : 0)];
    for (let n = 0; n < 4; n += 1) {
      const amount = p[n + 4];
      const cv = inputs[n + 1];
      const connected = patched[n + 1] && !(synth && n === 3);
      const random = delay ? slow[n] : amount < 0 ? peaky() : Math.random() * 2 - 1;
      const modulation = connected
        ? amount >= 0 ? cv * amount : random * Math.abs(cv * amount)
        : random * Math.abs(amount);
      // Pitch CV is already in octaves. Internal spread spans two octaves.
      values[n] += modulation * (n === 3 && !connected ? 2 : 1);
    }
    const size = within(values[1]);
    const backward = size < 0.45;
    const distance = backward ? (0.45 - size) / 0.45 : (size - 0.45) / 0.55;
    held[0] = within(values[0]);
    held[1] = delay ? 0 : 0.03 * Math.pow(4 / 0.03, distance) * (backward ? -1 : 1);
    held[2] = within(values[2]);
    held[3] = values[3];
    first = false;
  }
  wasDelay = delay;
  for (let n = 0; n < 4; n += 1) out[n] = held[n];
};
`;
