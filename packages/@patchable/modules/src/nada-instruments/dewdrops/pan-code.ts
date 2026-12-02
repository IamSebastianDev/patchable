/** Random grain placement follows random timing or any randomized parameter. */
export const panCode = `// @in1 Time CV
// @in2 Size CV
// @in3 Shape CV
// @in4 Pitch CV
// @p1 Time amount
// @p2 Size amount
// @p3 Shape amount
// @p4 Pitch amount
// @p5 Density
return () => {
  let randomized = p[4] > 0;
  for (let n = 0; n < 4; n += 1) randomized ||= p[n] !== 0 && (!patched[n] || p[n] < 0);
  out[0] = Number(randomized);
};
`;
