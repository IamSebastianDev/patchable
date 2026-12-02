/** Grain scheduling and tap tempo, kept apart from the audio it starts. */
export const seedCode = `// @in1 Seed CV
// @in2 Density CV
// @in3 Seed button
// @in4 Freeze button
// @p1 Density
// @p2 Latched
// @out1 Grain
// @out2 Base delay (seconds)
// @out3 Activity
// @out4 Latched
let phase = 0;
let count = 0;
let elapsed = 0;
let last = -1;
let period = 0.5;
let pulse = 0;
let tapping = false;
let previousDensity;
let held = 0;
const binary = [1, 2, 4, 8, 16];
const subdivisions = [1, 2, 3, 4, 6, 8, 10, 12, 16];

return () => {
  elapsed += 1 / sampleRate;
  const edge = rising(0, inputs[0]);
  const pressed = rising(1, inputs[2]);
  const freezePressed = rising(2, inputs[3]);
  keep.latched ??= p[1] > 0.5;
  if (pressed) keep.latched = false;
  held = inputs[2] > 0.5 ? held + 1 : 0;
  if (held >= sampleRate * 4 || (inputs[2] > 0.5 && freezePressed)) keep.latched = true;
  const latched = keep.latched;
  const density = Math.max(-1, Math.min(1, p[0]));
  if (density !== previousDensity) tapping = false;
  previousDensity = density;
  const amount = Math.abs(density);
  const rate = amount < 0.001 ? 0 : 0.125 * Math.pow(130.8128 / 0.125, amount) * Math.pow(2, inputs[1]);
  const clocked = latched && patched[0];
  let hit = false;

  if (edge || pressed) {
    if (last >= 0) {
      period = Math.max(2 / sampleRate, elapsed - last);
      if (pressed) tapping = true;
    }
    last = elapsed;
  }

  if (clocked) {
    if (edge) {
      count += 1;
      const division = Math.max(1, Math.ceil(16 * (1 - amount)));
      hit = density < 0 ? (count - 1) % division === 0 : Math.random() < density;
    }
    if (pressed) hit = true;
  } else {
    const active = latched || inputs[0] > 0.5 || inputs[2] > 0.5;
    if (edge || pressed) { hit = true; phase = 0; }
    if (active && rate > 0) {
      phase += rate / sampleRate;
      const due = density < 0 ? phase >= 1 : Math.random() < rate / sampleRate;
      if (due) { hit = true; phase %= 1; }
    }
    if (!active) phase = 0;
  }

  // A low sample between adjacent grains, even at audio-rate densities.
  out[0] = hit && pulse === 0 ? 1 : 0;
  pulse = out[0];
  const tapped = clocked || !latched || tapping;
  const ratios = density < 0 ? binary : subdivisions;
  out[1] = tapped ? period / ratios[Math.round(amount * (ratios.length - 1))] : rate > 0 ? 1 / rate : 32;
  out[2] = out[0];
  out[3] = latched ? 0.7 + 0.3 * Math.sin(elapsed * Math.PI) : Number(inputs[2] > 0.5);
};
`;
