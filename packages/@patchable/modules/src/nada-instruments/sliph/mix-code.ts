/** Kept downstream of both cores so series routing never makes a graph cycle. */
export const mixCode = `// @in1 First filter
// @in2 Second filter
// @in3 Routing CV
// @p1 Routing
// @p2 Routing CV amount
// @out1 Main

return () => {
  const routing = Math.min(1, Math.max(0, p[0] + inputs[2] * p[1]));
  return inputs[0] + (inputs[1] - inputs[0]) * routing;
};
`;
