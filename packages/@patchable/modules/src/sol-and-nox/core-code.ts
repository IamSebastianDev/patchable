/**
 * One of the two analog oscillators, of which both modules' cores are a copy: a
 * ramp reset by a timer, a comparator for the pulse and a divider for the sub.
 * Modelled on the schematics, without the imperfections of the real parts.
 *
 * Edges are smoothed over the two samples they fall between (polyBLEP), which
 * puts the outputs one sample late.
 */
export const coreCode = `// A ramp, pulse and sub core, after the schematics of Castor & Pollux
// by Winterbloom (CERN-OHL-P v2).

// @in1 Pitch
// @in2 Width
// @in3 Sync in
// @p1 Mode
// @out1 Ramp
// @out2 Pulse
// @out3 Sub
// @out4 Sync out

const RAMP = 0;
const PULSE = 1;
const SUB = 2;

let phase = 0;
let sub = 1;
let threshold = 0;
// How long ago within this sample the ramp was last reset, or 0 where it was not.
let wrapped = 0;

// This sample as it stands, and the one before, which is still open to smoothing.
const now = [0, 0, 0];
const before = [0, 0, 0];
// The outputs are AC coupled: what each last had in and gave out.
const had = [0, 0, 0];
const gave = [0, 0, 0];

// A jump of some height, \`ago\` of a sample back from this one.
const jump = (wave, height, ago) => {
  before[wave] += (height * ago * ago) / 2;
  now[wave] -= (height * (1 - ago) * (1 - ago)) / 2;
};

// The ramp runs from one level to another, ending \`ago\` back, and may pass the
// comparator's threshold on the way.
const climb = (from, to, ago, step) => {
  if (from < threshold && to >= threshold) jump(PULSE, 2, ago + (to - threshold) / step);
};

// The timer starts over: the ramp falls, the pulse may fall, the sub turns over.
const reset = (level, ago) => {
  jump(RAMP, -2 * level, ago);
  if (threshold > 0 && level >= threshold) jump(PULSE, -2, ago);
  sub = -sub;
  jump(SUB, 2 * sub, ago);
  wrapped = Math.max(ago, 1e-6);
};

const advance = (step, sync) => {
  const own = phase + step >= 1 ? (phase + step - 1) / step : -1;

  // Its own timer comes first, unless the other's got there before it.
  if (own > sync) {
    climb(phase, 1, own, step);
    reset(1, own);
    phase = 0;
  }

  // \`span\` is how much of the sample is still ahead of where the ramp stands.
  const span = own > sync ? own : 1;
  if (sync < 0) {
    climb(phase, phase + span * step, 0, step);
    phase += span * step;
    return;
  }

  const level = phase + (span - sync) * step;
  climb(phase, level, sync, step);
  reset(level, sync);
  climb(0, sync * step, 0, step);
  phase = sync * step;
};

return () => {
  const hz = 16.35159783 * 2 ** inputs[0];
  const step = Math.min(0.45, hz / sampleRate);
  threshold = inputs[1];

  // The one sample delay: last sample goes out, this one is worked out.
  for (let wave = 0; wave < 3; wave += 1) {
    before[wave] = now[wave];
  }
  now[RAMP] = 0;
  now[PULSE] = 0;
  now[SUB] = 0;
  wrapped = 0;

  const synced = Math.round(p[0]) === 3 && inputs[2] > 0;
  advance(step, synced ? inputs[2] : -1);

  now[RAMP] += 2 * phase - 1;
  // Centred on its own average, which leaves nothing at either end of the width.
  now[PULSE] += 2 * (Number(phase >= threshold) - (1 - threshold));
  now[SUB] += sub;

  // A high pass at 0.3 Hz.
  const hold = 1 - (2 * Math.PI * 0.3) / sampleRate;
  for (let wave = 0; wave < 3; wave += 1) {
    gave[wave] = before[wave] - had[wave] + hold * gave[wave];
    had[wave] = before[wave];
    out[wave] = gave[wave];
  }
  out[3] = wrapped;
};
`;
