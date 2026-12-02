/** The mode has a persistent rotary setting and four essential indicators. */
export const halosModeCode = `// @p1 Mode
// @out1 Room
// @out2 Plate
// @out3 Hall
// @out4 Cloud
return () => {
  const mode = Math.round(p[0]);
  for (let n = 0; n < 4; n++) out[n] = mode === n ? 1 : 0;
};
`;
