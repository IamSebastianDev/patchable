/**
 * The body the sticks push: it has weight, so it lags behind them, swings past
 * and settles. Squeezing slows its time, to a standstill with L2 pulled all the
 * way, after which it carries on from where it hung.
 */
export const swayBodyCode = `// @in1 Push across
// @in2 Push up
// @in3 Slow
// @p1 Weight
// @out1 Lean
// @out2 Lift

const within = (value) => Math.min(1, Math.max(-1, value));
// Short of what would creep in without ever swinging past.
const DAMPING = 0.55;

let x = 0, y = 0, across = 0, up = 0;

return () => {
  const dt = (1 - Math.min(1, Math.max(0, inputs[2]))) / sampleRate;
  // From six swings a second, light, down to one in three seconds.
  const swing = 2 * Math.PI * 6 * (1 / 20) ** p[0];
  // Both sticks push the one body, together or against each other.
  const toX = within(inputs[0]);
  const toY = within(inputs[1]);

  across += (swing * swing * (toX - x) - 2 * DAMPING * swing * across) * dt;
  up += (swing * swing * (toY - y) - 2 * DAMPING * swing * up) * dt;
  x += across * dt;
  y += up * dt;

  out[0] = within(x);
  out[1] = within(y);
};
`;
