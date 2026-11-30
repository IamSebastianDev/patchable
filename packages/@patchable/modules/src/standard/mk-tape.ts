import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

/*
 * A loop of tape: what is heard at the heads goes back onto it, duller and
 * pushed into saturation each time round. Moving the time moves the tape's
 * speed, so what is on it bends in pitch on the way.
 */
const code = `// @in1 Audio
// @in2 Time CV
// @p1 Time
// @p2 Repeat
// @p3 Mix
// @p4 Tone
// @p5 Wobble
// @p6 Drive
// @p7 Heads
// @out1 Mix
// @out2 Echoes

// Four seconds of tape, and where the record head is on it.
const tape = new Float32Array(sampleRate * 4);
let head = 0;
let delay;
let wow = 0;
let flutter = 0;
let dull = 0;
let rumble = 0;
let shown;

// Where the play heads sit, as shares of the time: one, two or three of them.
const heads = [[1], [0.5, 1], [0.33, 0.66, 1]];

// What was recorded that many samples ago, between two of them if need be.
const read = (back) => {
  const at = (head - back + tape.length) % tape.length;
  const whole = Math.floor(at);
  const next = (whole + 1) % tape.length;
  return tape[whole] + (tape[next] - tape[whole]) * (at - whole);
};

return () => {
  // Time at 1 per doubling. The motor takes a moment to get there.
  const seconds = p[0] * 2 ** inputs[1];
  const target = Math.min(3.9, Math.max(0.005, seconds)) * sampleRate;
  delay ??= target;
  delay += (target - delay) / (0.15 * sampleRate);

  // A slow sway and a quick shiver in the speed of the tape.
  wow = (wow + 0.6 / sampleRate) % 1;
  flutter = (flutter + 7.3 / sampleRate) % 1;
  const sway = Math.sin(2 * Math.PI * wow) * 0.003 + Math.sin(2 * Math.PI * flutter) * 0.0003;
  const drift = p[4] * sway * sampleRate;

  const playing = heads[p[6]] ?? heads[0];
  let echo = 0;
  for (const share of playing) echo += read(Math.max(2, delay * share + drift));
  echo /= playing.length;

  // Each time round loses highs to the tone, and the lowest lows.
  dull += (echo - dull) * (1 - Math.exp((-2 * Math.PI * p[3]) / sampleRate));
  rumble += (dull - rumble) * 0.008;

  // Saturation keeps even endless repeats within bounds.
  const push = 1 + p[5] * 3;
  const dry = inputs[0];
  tape[head] = Math.tanh((dry + (dull - rumble) * p[1]) * push) / push;
  head = (head + 1) % tape.length;

  const wet = echo * (1 + p[5]);
  out[1] = wet;
  // The readout only needs telling when the number changes.
  const ms = Math.round((delay / sampleRate) * 1000);
  if (ms !== shown) show((shown = ms) + 'MS');
  return dry * (1 - p[2]) + wet * p[2];
};
`;

const parts: PartTexts = {
  time: ['Time', 'How long the tape takes to the furthest head. Moving it bends the echoes.'],
  repeat: ['Repeat', 'How much of the echo goes back onto the tape. Past full it builds.'],
  mix: ['Mix', 'From only the dry signal to only the echoes.'],
  tone: ['Tone', 'Each repeat loses what lies above this frequency.'],
  wobble: ['Wobble', 'How unsteady the tape runs.'],
  drive: ['Drive', 'How hard the tape is pushed into saturation.'],
  heads: ['Heads', 'How many play heads there are, spread along the time.'],
  in: ['In', 'The sound to echo.'],
  time_cv: ['Time CV', 'Moves the time: 1 doubles it, -1 halves it.'],
  echoes: ['Echoes', 'Only what comes off the tape.'],
  out: ['Out', 'The sound with its echoes.'],
};

const knobs = [
  {
    id: 'time',
    text: 'Time',
    x: 36,
    y: 108,
    min: 0.03,
    max: 2,
    default: 0.35,
    curve: 'exp',
    format: 'time',
  },
  {
    id: 'repeat',
    text: 'Repeat',
    x: 90,
    y: 108,
    min: 0,
    max: 1.2,
    default: 0.5,
    format: 'percent',
  },
  { id: 'mix', text: 'Mix', x: 144, y: 108, min: 0, max: 1, default: 0.4, format: 'percent' },
  {
    id: 'tone',
    text: 'Tone',
    x: 36,
    y: 172,
    min: 500,
    max: 12000,
    default: 3500,
    curve: 'exp',
    format: 'hz',
  },
  { id: 'wobble', text: 'Wobble', x: 90, y: 172, min: 0, max: 1, default: 0.25, format: 'percent' },
  { id: 'drive', text: 'Drive', x: 144, y: 172, min: 0, max: 1, default: 0.3, format: 'percent' },
] as const;

const jacks = [
  { id: 'in', dir: 'in', text: 'In', x: 27 },
  { id: 'time_cv', dir: 'in', text: 'CV', x: 69 },
  { id: 'echoes', dir: 'out', text: 'Echo', x: 111 },
  { id: 'out', dir: 'out', text: 'Out', x: 153 },
] as const;

/** A tape echo, written in firmware: open it in the workshop to see how. */
export const mkTape: ModuleSpec = withParts(parts)({
  name: 'MK TAPE',
  creator: 'Make Klang',
  description: 'Tape delay with one to three heads, wobble and saturation, written in code.',
  label: 'MK TAPE',
  category: 'Effects',
  tags: ['delay', 'echo', 'tape'],
  hp: 12,
  color: 'coal',
  finish: 'machined',
  controls: [
    { id: 'screen', kind: 'display', x: 90, y: 56, size: 132, height: 28, style: 'segment' },
    ...knobs.flatMap(({ text, ...knob }): ModuleSpec['controls'] => [
      { ...knob, kind: 'knob', size: 32 },
      { id: `${knob.id}_name`, kind: 'label', text, x: knob.x, y: knob.y + 28 },
    ]),
    {
      id: 'heads',
      kind: 'switch',
      appearance: 'rotary',
      style: 'pointer',
      options: ['one', 'two', 'three'],
      labels: ['1', '2', '3'],
      default: 'one',
      x: 90,
      y: 242,
    },
    { id: 'heads_name', kind: 'label', text: 'Heads', x: 90, y: 276 },
    ...jacks.flatMap(({ id, dir, text, x }): ModuleSpec['controls'] => [
      { id, kind: 'jack', dir, x, y: 322 },
      { id: `${id}_name`, kind: 'label', text, x, y: 348, plate: dir === 'out' },
    ]),
  ],
  nodes: [{ id: 'dsp', type: 'firmware', code }],
  wires: [
    ['time', 'dsp.p1'],
    ['repeat', 'dsp.p2'],
    ['mix', 'dsp.p3'],
    ['tone', 'dsp.p4'],
    ['wobble', 'dsp.p5'],
    ['drive', 'dsp.p6'],
    ['heads', 'dsp.p7'],
    ['in', 'dsp.in1'],
    ['time_cv', 'dsp.in2'],
    ['dsp.out1', 'out'],
    ['dsp.out2', 'echoes'],
    ['dsp.view', 'screen'],
  ],
});
