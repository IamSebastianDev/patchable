/** A DC-coupled, oversampled state-variable core with a two-stage input folder. */
export const filterCode = `// @in1 Audio
// @in2 Frequency CV
// @in3 V/Oct
// @in4 Resonance CV
// @in5 Drive CV
// @in6 Mode CV
// @in7 First cutoff
// @in8 Shift
// @p1 Frequency
// @p2 Resonance
// @p3 Drive
// @p4 Character
// @p5 Mode
// @p6 Frequency CV amount
// @p7 Resonance CV amount
// @out1 Audio
// @out2 Cutoff in octaves
// @out3 Input level

// Original DSP after Blades' documented behaviour, not a circuit emulation.
// Four steps per sample give the folder and audio-rate modulation more room.
const rate = sampleRate * 4;
const centre = Math.sqrt(8 * 18000);
const clamp = (value) => Math.min(1, Math.max(0, value));
const fold = (value) => 2 / Math.PI * Math.asin(Math.sin(value * Math.PI / 2));
let band = 0;
let low = 0;
let previous = 0;
let coefficient = 0;
let frequency;

return () => {
  const relative = Math.log2(p[0] / centre);
  const coupled = inputs[7] > 0.5 ? inputs[6] : 0;
  const octaves = relative + coupled + inputs[2] + inputs[1] * p[5] * 5;
  const hz = Math.min(sampleRate * 0.4, Math.max(1, centre * 2 ** octaves));
  if (hz !== frequency) {
    frequency = hz;
    coefficient = Math.tan(Math.PI * hz / rate);
  }

  const resonance = clamp(p[1] + inputs[3] * p[6]);
  // The unpatched drive input supplies a small positive bias, as on Blades.
  const gain = Math.max(0, p[2] * 2 + (patched[4] ? inputs[4] : 0.2));
  const character = clamp(p[3]);
  const mode = clamp(p[4] + inputs[5]);
  const position = mode * 2;
  const angle = Math.min(position, 2 - position) * Math.PI / 2;
  const a = Math.cos(angle);
  const b = Math.sin(angle);
  let result = 0;
  let level = 0;

  for (let step = 1; step <= 4; step += 1) {
    const sample = previous + (inputs[0] - previous) * step / 4;
    const driven = sample * gain;
    const clipped = Math.tanh(driven);
    const folded = fold(fold(driven) * 2) / 2;
    const input = clipped + (folded - clipped) * character;
    level += Math.abs(input) / 4;

    // Nonlinear damping bounds the self-oscillation. A tiny deterministic
    // excitation starts it from silence without adding a random noise source.
    const excitation = resonance > 0.96 && band === 0 && low === 0 ? 1e-8 : 0;
    const damping = 2 * (1 - resonance) - 0.08 * resonance + 0.15 * band * band * resonance;
    const g = coefficient;
    const high = (input + excitation - low - (g + damping) * band) / (1 + g * (g + damping));
    const bp = g * high + band;
    const lp = g * bp + low;
    band = g * high + bp;
    low = g * bp + lp;

    // Equal-power segments keep the singing core alive while its phase moves.
    result += (mode <= 0.5 ? a * lp + b * bp : a * high + b * bp) / 4;
  }

  previous = inputs[0];
  out[0] = result;
  out[1] = Math.log2(hz / centre);
  out[2] = level;
};
`;
