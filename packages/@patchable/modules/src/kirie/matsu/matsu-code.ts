/*
 * A clock in sixteenth notes with swing: every second sixteenth is held back, and
 * the beat stays where it is.
 */
export const matsuCode = `// @in1 Reset
// @p1 Tempo
// @p2 Swing
// @p3 Run
// @out1 x1
// @out2 x2
// @out3 /4

// How many sixteenths have gone by, within a bar of four beats.
let position = 0;

return () => {
  if (rising(0, inputs[0])) {
    position = 0;
    // One sample of rest, so that the step starting over has an edge of its own.
    return;
  }
  if (p[2] < 0.5) return;

  // Two sixteenths share their time: straight, the first has half of it, at full
  // swing three quarters.
  const split = 1 + 0.5 * Math.min(1, Math.max(0, p[1]));
  const pair = position % 2;
  const through = pair < split ? pair / split : (pair - split) / (2 - split);

  out[0] = through < 0.5 ? 1 : 0;
  out[1] = (through * 2) % 1 < 0.5 ? 1 : 0;
  out[2] = position % 4 < 2 ? 1 : 0;

  position = (position + (p[0] * 4) / 60 / sampleRate) % 16;
};
`;
