/** A triangle in step with a sine, which the arc sine straightens. */
export const baaahTriangleCode = `// @in1 Sine
// @out1 Triangle
return () => (2 / Math.PI) * Math.asin(Math.max(-1, Math.min(1, inputs[0])));
`;
