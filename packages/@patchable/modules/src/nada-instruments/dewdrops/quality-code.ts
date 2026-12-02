/** Each recording format also defines its dry path and unpatched oscillator resolution. */
export const qualityCode = `const clip = (value) => Math.max(-1, Math.min(1, value));
const unchanged = (value) => value;
const linear = (bits) => {
  const scale = Math.pow(2, bits - 1);
  return (value) => Math.round(value * scale) / scale;
};
const logarithm = Math.log(256);
const companded = (value) => {
  const encoded = Math.sign(value) * Math.log1p(255 * Math.abs(value)) / logarithm;
  const rounded = Math.round(encoded * 127) / 127;
  return Math.sign(rounded) * Math.expm1(Math.abs(rounded) * logarithm) / 255;
};
const saturation = Math.tanh(1.3);
const tape = (value) => Math.tanh(value * 1.3) / saturation;
const steady = () => 1;
const cassette = (wow, flutter) => 1 + 0.004 * Math.sin(2 * Math.PI * wow) + 0.001 * Math.sin(2 * Math.PI * flutter);
const pcm4 = linear(4);
const pcm7 = linear(7);
const pcm12 = linear(12);
const pcm16 = linear(16);
const qualities = [
  { rate: 48000, seconds: 8, encode: pcm16, saturate: unchanged, drift: steady, dry: pcm16, synthWet: pcm16, synthDry: pcm16 },
  { rate: 32000, seconds: 16, encode: pcm12, saturate: unchanged, drift: steady, dry: pcm12, synthWet: pcm7, synthDry: pcm7 },
  { rate: 24000, seconds: 20, encode: pcm12, saturate: tape, drift: steady, dry: unchanged, synthWet: pcm4, synthDry: pcm16 },
  { rate: 24000, seconds: 32, encode: companded, saturate: tape, drift: cassette, dry: companded, synthWet: pcm4, synthDry: pcm4 },
];
`;
