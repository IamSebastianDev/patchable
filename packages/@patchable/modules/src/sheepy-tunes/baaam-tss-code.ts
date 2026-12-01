/**
 * Both hats as one program: six square waves out of tune with each other, and
 * noise, cut high. The Open gate is looked at as the hat is struck, and says which
 * of two decays that hit rings by, so that even a short pulse opens it. The next
 * closed hit chokes an open one.
 */
export const baaamTssCode = `// @p1 Tune
// @p2 Metal
// @p3 Open decay
// @p4 Closed decay
// @p5 Tone
// @in1 Trigger
// @in2 Gain
// @in3 Open
// @in4 V/Oct
// @in5 Metal CV
// @in6 Button
// @out1 Hats
// @out2 Envelope

// How much of a decay time constant it takes to fall by 60 dB.
const FALL = 6.9;
// The ratios of the six oscillators of a classic drum machine, as Hz.
const PARTIALS = [205.3, 304.4, 369.6, 522.7, 540, 800];
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

state.phases = state.phases ?? PARTIALS.map(() => 0);

return () => {
  const jack = rising(0, inputs[0]);
  const button = rising(1, inputs[5]);
  if (jack || button) {
    state.rising = true;
    state.since = 0;
    state.open = false;
  }
  // A moment's grace, for a gate that arrives a little after the trigger.
  state.since = (state.since ?? 0) + 1;
  if (state.since < 0.005 * sampleRate && inputs[2] > 0.5) state.open = true;

  let level = state.level ?? 0;
  if (state.rising) {
    level += 1 / (0.0005 * sampleRate);
    if (level >= 1) {
      level = 1;
      state.rising = false;
    }
  } else {
    const time = state.open ? clamp(p[2], 0.05, 4) : clamp(p[3], 0.01, 1);
    level *= Math.exp(-FALL / (time * sampleRate));
  }
  state.level = level;

  const pitch = p[0] * Math.pow(2, inputs[3]);
  let ring = 0;
  for (let i = 0; i < PARTIALS.length; i++) {
    state.phases[i] = (state.phases[i] + (PARTIALS[i] * pitch) / sampleRate) % 1;
    ring += state.phases[i] < 0.5 ? 1 : -1;
  }

  const metal = clamp(p[1] + inputs[4], 0, 1);
  const source = (metal * ring) / 3 + (1 - metal) * (Math.random() * 2 - 1);

  // A high pass of two poles, whose corner Tone sets.
  const cutoff = 3000 * Math.pow(4, clamp(p[4], 0, 1));
  const f = 2 * Math.sin((Math.PI * Math.min(cutoff, sampleRate / 6)) / sampleRate);
  state.low = (state.low ?? 0) + f * (state.band ?? 0);
  const high = source - state.low - 1.2 * (state.band ?? 0);
  state.band = (state.band ?? 0) + f * high;

  const gain = patched[1] ? clamp(inputs[1], 0, 1) : 1;
  out[0] = Math.tanh(1.4 * high) * level * gain;
  out[1] = level;
};
`;
