/** A finite train of sample-counted pulses; only settings, never a running burst, are saved. */
export const burstCode = `// @in1 Trigger
// @in2 Hit
// @in3 Reset
// @in4 Count CV
// @in5 Rate CV
// @p1 Count
// @p2 Rate
// @p3 Width
// @out1 Pulse
// @out2 Active

let remaining = 0;
let elapsed = 0;
let interval = 0;
let width = 0;

// Freeze the settings at each start. A low sample always separates two pulses.
const start = () => {
  remaining = Math.min(16, Math.max(1, Math.round(p[0] + inputs[3])));
  const rate = Math.min(100, Math.max(1, p[1] + inputs[4]));
  interval = Math.round(sampleRate / rate);
  const seconds = Math.min(0.1, Math.max(0.001, p[2]));
  width = Math.min(interval - 1, Math.max(1, Math.round(seconds * sampleRate)));
  elapsed = 0;
};

return () => {
  // Read both edges even while Reset is held, or another input is already high.
  const trigger = rising(0, inputs[0]);
  const hit = rising(1, inputs[1]);
  if (inputs[2] > 0.5) {
    remaining = 0;
    out[0] = 0;
    out[1] = 0;
    return;
  }

  if (trigger || hit) start();
  const active = remaining > 0;
  out[0] = Number(active && elapsed < width);
  out[1] = Number(active);
  if (!active) return;

  elapsed += 1;
  // Active ends with the last high sample, rather than waiting another interval.
  if (remaining === 1 && elapsed >= width) {
    remaining = 0;
    return;
  }
  if (elapsed < interval) return;

  remaining -= 1;
  elapsed = 0;
};
`;
