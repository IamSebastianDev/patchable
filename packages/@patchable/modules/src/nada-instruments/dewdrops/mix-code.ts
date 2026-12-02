/** The assignable CV follows the selected destination, or all three together. */
export const mixCode = `// @in1 Assignable CV
// @in2 Destination
// @p1 Feedback
// @p2 Dry/wet
// @p3 Reverb
// @out1 Feedback
// @out2 Dry/wet
// @out3 Reverb
const eased = [0, 0, 0];
let first = true;
return () => {
  const selected = Math.round(inputs[1]);
  for (let n = 0; n < 3; n += 1) {
    const target = Math.max(0, Math.min(1, p[n] + (selected === n || selected === 3 ? inputs[0] : 0)));
    eased[n] = first ? target : eased[n] + (target - eased[n]) * 0.002;
    out[n] = eased[n];
  }
  first = false;
};
`;
