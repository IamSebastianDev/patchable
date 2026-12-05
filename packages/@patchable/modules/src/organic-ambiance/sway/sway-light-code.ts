/** Where the light gathers: on the side the body leans to, brighter the more it is stirred. */
export const swayLightCode = `// @in1 Lean
// @in2 Lift
// @in3 Stir
// @out1 East
// @out2 North
// @out3 West
// @out4 South

// What each side keeps with the body in the middle.
const REST = 0.2;

return () => {
  const glow = (toward) => Math.min(1, REST + 0.8 * Math.max(0, toward) + 0.3 * inputs[2]);

  out[0] = glow(inputs[0]);
  out[1] = glow(inputs[1]);
  out[2] = glow(-inputs[0]);
  out[3] = glow(-inputs[1]);
};
`;
