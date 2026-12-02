/** Select a waveform before evaluating it; no per-sample bank array is needed. */
export const waveformCode = `const sine = (phase) => Math.sin(2 * Math.PI * phase);
const waveforms = [
  sine,
  (phase) => Math.sin(2 * Math.PI * phase + sine(phase) * 2),
  (phase) => 1 - 4 * Math.abs(phase - 0.5),
  (phase) => Math.tanh(sine(phase) * 4),
  (phase) => (sine(phase) + Math.sin(6 * Math.PI * phase)) / 2,
  (phase) => Math.sin(2 * Math.PI * phase + Math.sin(6 * Math.PI * phase) * 3),
  (phase) => Math.tanh((2 * phase - 1) * 2),
  (phase) => sine(phase) * Math.sin(4 * Math.PI * phase),
];
`;
