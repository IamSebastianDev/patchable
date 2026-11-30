/**
 * The sequencer of Wednesday Redux, as firmware: it can be read and changed in
 * the workshop. A loop of ticks is made from the settings all at once, so that
 * the same settings always play the same loop, and is then played.
 */
export const brain = `/*
 * Wednesday Redux, a tribute to Tuesday by This is Not Rocket Science. The ways
 * of making notes and of thinning them are adapted from Tuesday's firmware,
 * github.com/ThisIsNotRocketScience/Eurorack-KDS, written anew and not the same.
 * Its notice:
 *
 * MIT License. Copyright (c) 2017 This is not Rocket Science.
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in
 * the Software without restriction, including without limitation the rights to
 * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
 * of the Software, and to permit persons to whom the Software is furnished to do
 * so, subject to the following conditions: The above copyright notice and this
 * permission notice shall be included in all copies or substantial portions of
 * the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
 * EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
 * MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO
 * EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES
 * OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,
 * ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
 * DEALINGS IN THE SOFTWARE.
 */

// @in1 Clock
// @in2 Reset
// @p1 X
// @p2 Y
// @p3 Density
// @p4 Tempo
// @p5 Way
// @p6 Scale
// @p7 Ticks
// @p8 Beats
// @out1 Note
// @out2 Velocity
// @out3 Gate
// @out4 Pulses

const SCALES = [
  [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10], [0, 2, 3, 5, 7, 9, 10], [0, 3, 5, 6, 7, 10],
  [0, 3, 5, 7, 10], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [0, 4, 7], [0, 3, 7],
];
const TICKS = [2, 3, 4, 5];
const BEATS = [4, 8, 16, 32];

// ---- Chance that repeats --------------------------------------------------

const random = (seed) => {
  let memory = seed | 0;
  const next = () => {
    memory = (Math.imul(memory, 214013) + 2531011) | 0;
    return (memory >>> 16) & 0x7fff;
  };

  return {
    next,
    below: (count) => next() % count,
    byte: () => (next() >> 7) & 0xff,
    coin: () => (next() >> 13) & 1,
    // True this often out of 256.
    chance: (often) => ((next() >> 6) & 0xff) < often,
  };
};

// ---- What a tick holds ----------------------------------------------------
// A degree of the scale and an octave, or a rest. \`velocity\` decides whether it
// is heard at all, \`length\` is in ticks and \`slide\` in steps of 50 ms.

const note = (degree, more) =>
  ({ degree, octave: 0, velocity: 255, accent: 0, slide: 0, length: 0.66, ...more });

// Now and then a note is held, or slides in.
const loose = (r) => ({
  length: r.chance(64) ? 1 + r.below(3) : 0.66,
  slide: r.coin() && r.coin() ? 1 + r.below(3) : 0,
});

// ---- The ways of making a loop --------------------------------------------
// Each is made once with the settings, and answers with what gives tick \`i\`.

// Three against four: a low note, the same an octave up, and a high one.
const trance = ({ x, y }) => {
  const r = random(x >> 3);
  const e = random(y >> 3);
  const drawLow = () => Math.max(0, (e.next() & 0x15) - 7) - 4;
  let high = r.below(8);
  let turn = r.below(8);
  let low = drawLow();

  return (i) => {
    const part = (i + turn) % 3;
    const loud = part === 2;
    if (part === 0 && e.coin() && e.coin()) low = drawLow();
    const played = note(loud ? high : low, { octave: part });
    if (part === 1 && r.coin()) turn = r.below(8);
    if (loud && r.coin()) high = r.below(8);

    return {
      ...played,
      length: r.chance(loud ? 79 : 206) ? 1 + r.below(3) : 0.66,
      // The high notes are stressed, and so come through a thinner line.
      velocity: loud ? 127 + (r.byte() >> 1) : r.byte(),
      accent: r.chance(loud ? 29 : 156) ? 1 : 0,
      slide: r.chance(loud ? 64 : 1) ? r.below(2) : 0,
    };
  };
};

// Acid: short figures of a low note and two high ones, with slides and rests.
const stomp = ({ x, y }) => {
  const r = random(y >> 2);
  const e = random(x >> 2);
  let low = r.below(3);
  const high = [r.below(7), r.below(5)];
  const top = () => high[r.below(2)];
  // Each figure as its steps: from where, in which octave, and how.
  const figures = [
    () => [{ silent: true }],
    () => [{ degree: low }],
    () => [{ degree: low }],
    () => [{ degree: low }, { degree: top(), octave: 1 }],
    () => [{ degree: top(), octave: 1 }, { degree: low }],
    () => [{ degree: low }, { degree: top(), octave: 1, slide: 1 + r.below(3) }],
    () => [{ degree: top(), octave: 1 }, { degree: low, slide: 1 + r.below(3) }],
  ];
  let queue = [];
  let rest = 0;
  let last = note(low);

  return () => {
    if (rest > 0) {
      rest -= 1;
      return { ...last, degree: null, velocity: 80 };
    }
    if (queue.length === 0) {
      if (r.chance(156)) low = r.below(3);
      if (r.chance(156)) high[0] = r.below(7);
      if (r.chance(156)) high[1] = r.below(5);
      queue = figures[e.below(figures.length)]();
    }
    const { silent, ...step } = queue.shift();
    if (queue.length === 0 && e.coin()) rest = e.below(2);
    last = silent ? note(last.degree, { octave: last.octave }) : note(step.degree, step);

    return {
      ...last,
      velocity: silent ? e.byte() >> 2 : 100 + (e.byte() >> 1),
      accent: r.chance(106) ? 1 : 0,
      length: r.chance(106) ? 1 + r.below(3) : 0.66,
    };
  };
};

// A walk through a table of which note tends to follow which two.
const markov = ({ r }) => {
  const table = Array.from({ length: 64 }, () => [r.below(8), r.below(8)]);
  let before = r.below(8);
  let latest = r.below(8);

  return () => {
    const degree = table[before * 8 + latest][r.coin()];
    before = latest;
    latest = degree;

    return note(degree, {
      octave: r.coin(),
      ...loose(r),
      accent: r.chance(156) ? 1 : 0,
      velocity: r.byte(),
    });
  };
};

// Two slow waves a little out of step, one low and one an octave up. X shapes
// them from a sine through a saw and a triangle to a square; Y sets how often
// the upper one speaks.
const wobble = ({ x, y, length }) => {
  const r = random(y >> 2);
  const e = random(x >> 2);
  const shapes = [
    (at) => Math.sin(2 * Math.PI * at),
    (at) => 2 * ((at + 0.5) % 1) - 1,
    (at) => 4 * Math.abs(((at + 0.75) % 1) - 0.5) - 1,
    (at) => (at < 0.5 ? 1 : -1),
  ];
  const mix = (x / 255) * 2.999;
  const wave = (at) => {
    const [from, to] = [shapes[Math.floor(mix)], shapes[Math.floor(mix) + 1]];
    return from(at) + (to(at) - from(at)) * (mix % 1);
  };
  const steps = [1 / length, 0.8125 / Math.floor(Math.max(4, length) / 4)];
  const phase = [0, 0];
  let above = 0;

  return () => {
    phase.forEach((at, index) => (phase[index] = (at + steps[index]) % 1));
    const upper = r.chance(256 - y) ? 1 : 0;
    const crossed = upper !== above;
    above = upper;

    return note(Math.floor(wave(phase[upper]) * 3.999), {
      octave: upper,
      slide: crossed && r.chance(56) ? r.below(3) : 0,
      velocity: e.byte(),
      accent: r.chance(206) ? 1 : 0,
    });
  };
};

// A chord run up or down on every beat, the same run until it changes.
const arp = ({ r, ticks }) => {
  const seed = r.next();
  let chord = random(seed);
  let base = r.below(3);
  let down = r.byte() % 2;

  return (i) => {
    const first = i % ticks === 0;
    if (first) {
      chord = random(seed);
      if (r.chance(224)) base = r.below(3);
      if (r.chance(16)) down = r.byte() % 2;
    }
    const at = down ? ticks - (i % ticks) - 1 : i % ticks;
    const accent = chord.chance(224) || first ? 1 : 0;
    const slide = chord.chance(128) ? chord.byte() % 3 : 0;
    const rests = chord.chance(48);

    return note(rests ? null : at * 2 + base, {
      accent,
      slide,
      length: [0.66, 1.66, 2.66][rests ? 0 : chord.byte() % 3],
      velocity: r.byte() >> 1,
    });
  };
};

// Runs of a chord that keeps changing: X sets how long the chord is.
const frenzy = ({ r, x }) => {
  const long = 3 + (x >> 6);
  const draw = () => ({ spread: 2 + r.below(3), offset: r.below(5), runs: (r.below(4) + 1) * 2 });
  const slow = r.coin() ? r.coin() : 0;
  let seed = r.next();
  let voice = random(seed);
  let chord = draw();
  let down = r.coin() ? r.coin() : 0;
  let index = 0;
  let rest = 0;

  return () => {
    if (rest > 0) {
      rest -= 1;
      return note(null, { velocity: voice.byte() });
    }
    let accent = 0;
    let pause = 0;
    if (index === long) {
      index = 0;
      accent = 1;
      chord = { ...chord, runs: chord.runs - 1 };
      if (r.chance(56)) pause = 1 + r.below(3);
      if (chord.runs === 0) {
        seed = r.next();
        chord = draw();
        if (r.coin()) down = r.coin() ? r.coin() : 0;
      }
      voice = random(seed);
    }
    const at = down ? long - index - 1 : index;
    index += 1;
    rest = slow + pause;

    return note(at * chord.spread + chord.offset, {
      accent,
      length: slow ? 1.66 : 0.66,
      velocity: voice.byte(),
    });
  };
};

// A voltage taken four times a loop and followed lazily: the more X, the lazier.
const lazy = ({ x, y, length }) => {
  const r = random(y >> 2);
  const e = random(x >> 4);
  const ease = 100 / (100 + x * 4);
  let current = r.below(64);
  let target = current;
  let speed = 0;
  let quarter = 0;

  return (i) => {
    const now = Math.floor((4 * (i + 1)) / length) % 4;
    if (now !== quarter) {
      quarter = now;
      target = r.below(8);
    }
    speed += (target - current - speed) * ease;
    current += speed;

    return note(Math.min(24, Math.floor(Math.abs(current))), {
      ...loose(r),
      velocity: e.byte(),
      accent: r.chance(206) ? 1 : 0,
    });
  };
};

// Up the scale and back to the bottom: X is how far, Y where it starts.
const walk = ({ r, x, y, scale }) => {
  const far = 1 + Math.floor((x * scale.length * 3) / 255);
  let at = Math.floor((far * y) / 255);

  return () => {
    const played = note(at % far, { velocity: r.byte(), accent: r.coin(), ...loose(r) });
    at = (at + 1) % far;
    return played;
  };
};

// The root, in a groove: X picks one of the orders its stresses can come in,
// and Y where the octaves jump.
const easy = ({ r, x, y, ticks }) => {
  const size = Math.min(5, ticks);
  const jumps = random(y >> 2);
  const left = Array.from({ length: size }, (_, i) => 200 - Math.floor((i * 200) / size));
  const orders = left.reduce((product, _, i) => product * (i + 1), 1);
  let pick = Math.floor((x / 256) * orders);
  // The pick-th order of the stresses, counted off one place at a time.
  const stresses = Array.from({ length: size }, () => {
    const index = pick % left.length;
    pick = Math.floor(pick / left.length);
    return left.splice(index, 1)[0];
  });

  return (i) =>
    note(0, {
      octave: jumps.chance(36) ? 1 : 0,
      velocity: 50 + stresses[i % size],
      accent: r.coin(),
      ...loose(r),
    });
};

// Anything at all, from two octaves of the scale.
const chance = ({ r, scale }) => () =>
  note(r.below(scale.length * 2), { velocity: r.byte(), accent: r.coin(), ...loose(r) });

const WAYS = [trance, stomp, markov, wobble, arp, frenzy, lazy, walk, easy, chance];

// ---- Making the loop ------------------------------------------------------

const byte = (turned) => Math.min(255, Math.max(0, Math.floor(turned * 256)));
const pick = (value, count) => Math.min(count - 1, Math.max(0, Math.round(value)));

const settings = () => ({
  x: byte(p[0]),
  y: byte(p[1]),
  way: pick(p[4], WAYS.length),
  scale: pick(p[5], SCALES.length),
  ticks: TICKS[pick(p[6], TICKS.length)],
  beats: BEATS[pick(p[7], BEATS.length)],
});

// A degree as semitones from the root, octaves and all.
const pitch = ({ degree, octave }, scale) =>
  scale[((degree % scale.length) + scale.length) % scale.length] +
  12 * (octave + Math.floor(degree / scale.length));

const compose = ({ x, y, way, scale, ticks, beats }) => {
  const length = ticks * beats;
  const notes = SCALES[scale];
  const r = random((x >> 3) + (y >> 3) * 32);
  const tick = WAYS[way]({ r, x, y, ticks, length, scale: notes });

  return Array.from({ length }, (_, i) => {
    const { degree, ...rest } = tick(i);
    return { ...rest, semitones: degree === null ? null : pitch({ degree, octave: rest.octave }, notes) };
  });
};

// ---- Playing it -----------------------------------------------------------

const GAP = Math.round(0.005 * sampleRate);
const PULSE = Math.round(0.02 * sampleRate);

let made = '';
let loop = [];
let ticksPerBeat = 4;
let position = -1;
let period = 0.125 * sampleRate;
let since = 0;
let pulsed = false;
let due = 0;
// How loud a note has to be to be heard: set by what was last heard, and
// falling by one with every tick.
let threshold = 0;
let current = 0;
let target = 0;
let glide = 0;
let velocity = 0;
let accent = 0;
let held = 0;
let gap = 0;
const pulses = [0, 0, 0];

const play = () => {
  const settled = settings();
  ticksPerBeat = settled.ticks;
  const key = Object.values(settled).join();
  if (key !== made) {
    made = key;
    loop = compose(settled);
  }

  position = (position + 1) % loop.length;
  const short = Math.max(1, Math.min(PULSE, Math.floor(period / 2)));
  pulses[0] = short;
  if (position % ticksPerBeat === 0) pulses[1] = short;
  if (position === 0) pulses[2] = short;

  const most = Math.round(255 * (1 - Math.min(1, Math.max(0, p[2]))));
  threshold = Math.max(0, Math.min(most, threshold - 1));
  const tick = loop[position];
  if (tick.velocity < threshold) return;

  threshold = most;
  if (tick.semitones === null) {
    held = 0;
    velocity = 0;
    return;
  }

  target = tick.semitones / 12;
  glide = tick.slide ? (target - current) / (tick.slide * 0.05 * sampleRate) : 0;
  if (!tick.slide) current = target;
  velocity = Math.min(1, (tick.velocity / 2 + tick.accent * 127) / 254);
  accent = tick.accent;
  // A gate that is still up drops first, so that the new note is heard to start.
  gap = held > 0 ? GAP : 0;
  held = Math.floor(tick.length * period);
};

return () => {
  const outside = patched[0];
  since += 1;

  if (rising(1, inputs[1])) {
    position = -1;
    threshold = 0;
    due = 0;
  }

  if (outside) {
    if (rising(0, inputs[0])) {
      // How long a tick lasts is how far apart the last two pulses were.
      if (pulsed) period = since;
      pulsed = true;
      since = 0;
      play();
    }
  } else {
    pulsed = false;
    if (due <= 0) {
      period = (60 * sampleRate) / (Math.max(1, p[3]) * TICKS[pick(p[6], TICKS.length)]);
      due += period;
      play();
    }
    due -= 1;
  }

  if (glide !== 0) {
    current += glide;
    if (glide > 0 ? current >= target : current <= target) {
      current = target;
      glide = 0;
    }
  }

  const sounding = held > 0 && gap === 0;
  if (gap > 0) gap -= 1;
  else if (held > 0) held -= 1;

  const lit = pulses.map((left) => (left > 0 ? 1 : 0));
  for (let i = 0; i < 3; i++) if (pulses[i] > 0) pulses[i] -= 1;

  out[0] = current;
  out[1] = velocity;
  out[2] = sounding ? 1 : 0;
  // Accent, tick, beat and loop in one number, for the node beside this one.
  out[3] = ((sounding && accent ? 1 : 0) + 2 * lit[0] + 4 * lit[1] + 8 * lit[2]) / 16;
};
`;
