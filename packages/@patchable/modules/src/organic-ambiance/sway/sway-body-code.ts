/**
 * The body the sticks push: it has weight, so it lags behind them, swings past
 * and settles. Squeezing slows its time, to a standstill with a trigger pulled
 * all the way, after which it carries on from where it hung.
 */
export const swayBodyCode = `// @in1 Push across
// @in2 Push up
// @in3 Squeeze
// @in4 Buttons
// @p1 Weight
// @out1 Lean
// @out2 Lift
// @out3 Stir
// @out4 Strike

const within = (value, low, high) => Math.min(high, Math.max(low, value));
// Short of what would creep in without ever swinging past.
const DAMPING = 0.55;
// How much of a stir one panel's half of travel is, and how long it lasts.
const AGITATION = 0.1;
const FADE = 3;

let x = 0, y = 0, across = 0, up = 0, stir = 0;

return () => {
  const dt = 1 / sampleRate;
  // From six swings a second, light, down to one in three seconds.
  const swing = 2 * Math.PI * 6 * (1 / 20) ** p[0];
  const step = dt * (1 - within(inputs[2], 0, 1));
  // Both sticks push the one body, together or against each other.
  const toX = within(inputs[0], -1, 1);
  const toY = within(inputs[1], -1, 1);

  across += (swing * swing * (toX - x) - 2 * DAMPING * swing * across) * step;
  up += (swing * swing * (toY - y) - 2 * DAMPING * swing * up) * step;
  x += across * step;
  y += up * step;

  // The way travelled builds it, and it fades by itself.
  stir += AGITATION * Math.hypot(across, up) * step - (stir / FADE) * dt;
  stir = within(stir, 0, 1);

  out[0] = within(x, -1, 1);
  out[1] = within(y, -1, 1);
  out[2] = stir;
  out[3] = inputs[3] > 0.5 ? 1 : 0;
};
`;
