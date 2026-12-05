/** An original segmented envelope; stage changes preserve the level already reached. */
export const baaathCode = `// @in1 Gate
// @in2 Attack CV
// @in3 Decay CV
// @in4 Sustain CV
// @in5 Release CV
// @in6 Breathe
// @p1 Attack
// @p2 Decay
// @p3 Sustain
// @p4 Release
// @p5 Curve
// @p6 Mode
// @out1 Envelope
// @out2 Stage
// @out3 Gate

const clamp = (value) => Math.min(1, Math.max(0, value));
const stages = { idle: 0, attack: 1, decay: 2, sustain: 3, release: 4 };
let stage = 'idle';
let level = 0;
let start = 0;
let progress = 0;
let held = false;

const begin = (next) => {
  stage = next;
  start = level;
  progress = 0;
};

// Times stay in seconds on the panel. CV stretches time exponentially:
// one eighth of a signal unit doubles it, and negative CV shortens it.
const duration = (index) => Math.min(10, Math.max(0.0002, p[index] * 2 ** (inputs[index + 1] * 8)));
const sustain = () => clamp(p[2] + inputs[3]);

// A continuous family of curves, with a straight line at noon. This is
// evaluated from progress rather than fed back, so stage endings are explicit.
const bent = (position) => {
  const curvature = p[4] * 4;
  return curvature === 0 ? position : Math.expm1(position * curvature) / Math.expm1(curvature);
};

const ramp = (index, target, next) => {
  progress = Math.min(1, progress + 1 / (duration(index) * sampleRate));
  level = start + (target - start) * bent(progress);
  if (progress === 1) begin(next);
};

// Each state owns its own evolution. A completed attack chooses decay while
// held, or release after a short trigger; sustain is a level, never a duration.
const advance = {
  idle: () => { level = 0; },
  attack: () => ramp(0, 1, held ? 'decay' : 'release'),
  decay: () => ramp(1, sustain(), 'sustain'),
  sustain: () => { level = sustain(); },
  release: () => ramp(3, 0, 'idle'),
};

return () => {
  const gate = inputs[0] > 0.5 || inputs[5] > 0.5;
  const rising = gate && !held;
  held = gate;
  if (rising) begin('attack');

  // Trigger mode completes an attack even after a short gate. Gate mode
  // releases immediately. A new gate attacks from the current level.
  const active = stage === 'attack' || stage === 'decay' || stage === 'sustain';
  const finishingAttack = p[5] > 0.5 && stage === 'attack';
  if (!held && active && !finishingAttack) begin('release');

  advance[stage]();
  out[0] = level;
  out[1] = stages[stage];
  out[2] = held ? 1 : 0;
};
`;
