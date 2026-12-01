/**
 * What moves the three lamps behind the sky. None of it is in the hardware, and
 * nothing of it reaches the sound.
 * The small stars breathe on their own, every other one against the rest.
 */
export const lightsCode = `// Three lamps, each moved by something else the oscillators do, and a slow
// breath for the small stars.

// @in1 Sol
// @in2 Nox
// @in3 Nox pitch
// @in4 Nox width
// @in5 Sol pitch
// @out1 Beat
// @out2 Wobble
// @out3 Note
// @out4 Breath

let beat = 0;
let usualPitch;
let usualWidth;
let note;
let flare = 0;
let time = 0;

// The share of the way a value moves towards another each sample.
const share = (seconds) => 1 - Math.exp(-1 / (seconds * sampleRate));
const lit = (value) => Math.min(1, Math.max(0, value));

return () => {
  usualPitch ??= inputs[2];
  usualWidth ??= inputs[3];
  note ??= inputs[4];

  // How the two waves agree: it swells and fades as fast as they are detuned.
  beat += (inputs[0] * inputs[1] - beat) * share(0.03);

  // How far the LFO has Nox from where it usually is, in pitch or in width.
  usualPitch += (inputs[2] - usualPitch) * share(3);
  usualWidth += (inputs[3] - usualWidth) * share(3);

  // A flare as Sol moves by most of a semitone, which then dies away.
  if (Math.abs(inputs[4] - note) > 0.07) {
    note = inputs[4];
    flare = 1;
  }
  flare -= flare * share(0.4);

  out[0] = lit(0.4 + 2 * beat);
  out[1] = lit(45 * Math.abs(inputs[2] - usualPitch) + 3 * Math.abs(inputs[3] - usualWidth));
  out[2] = flare;

  // Once in seven seconds, between 0.2 and 0.7. In steps, so that the stars are
  // only redrawn a few times a second.
  time = (time + 1 / (7 * sampleRate)) % 1;
  out[3] = Math.round((0.45 + 0.25 * Math.sin(2 * Math.PI * time)) * 40) / 40;
};
`;
