/** The two gate sources are independent, so a held pad cannot mask its gate. */
export const halosControlCode = `// @in1 Freeze pad
// @in2 Freeze gate
// @in3 Clear pad
// @in4 Clear gate
// @p1 Interval
// @out1 Freeze
// @out2 Clear
// @out3 Semitones
const intervals = [-12, 7, 12, 19];

return () => {
  out[0] = inputs[0] > 0.5 || inputs[1] > 0.5 ? 1 : 0;
  out[1] = inputs[2] > 0.5 || inputs[3] > 0.5 ? 1 : 0;
  out[2] = intervals[Math.round(p[0])];
};
`;
