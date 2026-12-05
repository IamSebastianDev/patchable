/** The second input's normal changes from the dry input to the first filter. */
export const routingCode = `// @in1 First input
// @in2 First filter
// @in3 Second input
// @in4 Routing CV
// @p1 Routing
// @p2 Routing CV amount
// @out1 Second filter input

return () => {
  if (patched[2]) return inputs[2];

  const routing = Math.min(1, Math.max(0, p[0] + inputs[3] * p[1]));
  const series = Math.max(0, routing * 2 - 1);
  return inputs[0] + (inputs[1] - inputs[0]) * series;
};
`;
