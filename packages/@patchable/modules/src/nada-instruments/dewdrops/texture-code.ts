import { qualityCode } from './quality-code.js';
import { waveformCode } from './waveform-code.js';

/** The recording loop and its replay heads share a sample clock and a one-sample feedback path. */
export const textureCode = `// @in1 In L
// @in2 In R
// @in3 Grain
// @in4 Freeze
// @in5 Time
// @in6 Duration
// @in7 Pitch
// @in8 Shape
// @p1 Feedback
// @p2 Quality
// @p3 Base delay
// @p4 Random pan
// @p5 Density
// @p6 Root pitch CV
// @p7 Root pitch (semitones)
// @out1 Wet L
// @out2 Wet R
// @out3 Dry L
// @out4 Dry R
${qualityCode}
${waveformCode}
const capacity = Math.ceil(Math.max(sampleRate * 8, ...qualities.map(({ rate, seconds }) => rate * seconds)));
const recording = [new Float32Array(capacity), new Float32Array(capacity)];
const grains = Array.from({ length: 30 }, () => ({ remaining: 0 }));
const dry = [0, 0];
const wet = [0, 0];
const feedback = [0, 0];
const wrap = (at, length) => ((at % length) + length) % length;
const read = (ring, at, length) => {
  const place = wrap(at, length);
  const whole = Math.floor(place);
  return ring[whole] + (ring[(whole + 1) % length] - ring[whole]) * (place - whole);
};
const envelope = (phase, shape) => {
  const section = Math.min(2, Math.floor(shape * 3));
  const blend = shape * 3 - section;
  const rectangular = Math.min(1, phase * 200, (1 - phase) * 200);
  const decay = Math.exp(-7 * phase) * Math.min(1, phase * 200);
  const bell = 0.5 - 0.5 * Math.cos(2 * Math.PI * phase);
  const reverse = Math.exp(-7 * (1 - phase)) * Math.min(1, (1 - phase) * 200);
  if (section === 0) return rectangular + (decay - rectangular) * blend;
  if (section === 1) return decay + (bell - decay) * blend;
  return bell + (reverse - bell) * blend;
};
const clearGrains = () => {
  for (const grain of grains) grain.remaining = 0;
};

let head = 0;
let quality = -1;
let format = qualities[0];
let mono = true;
let length = 1;
let rate = sampleRate;
let clock = 0;
const configureRecording = (frozen, connections) => {
  const next = Math.max(0, Math.min(3, Math.round(p[1])));
  const single = connections !== 3;
  if (frozen || (quality === next && mono === single)) return;
  quality = next;
  format = qualities[quality];
  mono = single;
  rate = Math.min(sampleRate, format.rate);
  length = Math.min(capacity, Math.round(rate * format.seconds / (mono ? 1 : 2)));
  for (const ring of recording) ring.fill(0);
  head = 0;
  clearGrains();
};

// Patch changes open a five-second measurement window; the gain then stays put.
let gain = 1;
let peak = 0;
let calibrating = 0;
let connections = -1;
const calibrateInput = (now, left, right) => {
  if (now !== connections) {
    connections = now;
    calibrating = sampleRate * 5;
    peak = 0;
  }
  if (calibrating <= 0 || now === 0) return;
  peak = Math.max(peak, Math.abs(left), Math.abs(right));
  calibrating -= 1;
  if (calibrating === 0 && peak > 0.0001) gain = Math.min(39.81, Math.max(1, 0.7 / peak));
};

// The dry oscillator follows root pitch. The recorded carrier stays at C3 so
// granular playback applies that pitch once, just as it does to external audio.
let absent = 0;
let synth = false;
let pitch = 0;
let oscillator = 0;
let carrier = 0;
let waveform = waveforms[0];
const prepareInput = (now) => {
  absent = now === 0 ? absent + 1 : 0;
  synth = absent >= sampleRate * 10;
  pitch = Math.max(-6, Math.min(6, inputs[6]));
  const root = p[5] + p[6] / 12;
  oscillator = (oscillator + 130.8128 * Math.pow(2, root) / sampleRate) % 1;
  carrier = (carrier + 130.8128 / sampleRate) % 1;
  waveform = waveforms[Math.min(7, Math.floor(Math.max(0, p[0]) * 8))];
  const internal = synth ? waveform(oscillator) * 0.5 : 0;
  const left = synth ? internal : patched[0] ? inputs[0] : inputs[1];
  const right = synth ? internal : patched[1] ? inputs[1] : inputs[0];
  calibrateInput(now, left, right);
  dry[0] = clip(left * (synth ? 1 : gain));
  dry[1] = clip(right * (synth ? 1 : gain));
};

const recordInput = (frozen) => {
  clock += rate / sampleRate;
  if (clock < 1) return;
  clock -= 1;
  if (frozen) return;
  const amount = synth ? 0 : Math.max(0, Math.min(1, p[0]));
  const internal = synth ? waveform(carrier) * 0.5 : 0;
  for (let channel = 0; channel < 2; channel += 1) {
    const source = synth ? internal : dry[channel];
    recording[channel][head] = format.encode(clip(format.saturate(source + feedback[channel] * amount)));
  }
  head = (head + 1) % length;
};

let wow = 0;
let flutter = 0;
const advanceDrift = () => {
  wow = (wow + 0.7 / sampleRate) % 1;
  flutter = (flutter + 6.1 / sampleRate) % 1;
  return format.drift(wow, flutter);
};

const startGrain = (duration, frozen) => {
  if (synth && frozen) return;
  const grain = grains.find((piece) => piece.remaining <= 0);
  if (!grain) return;
  grain.length = Math.max(2, Math.round(Math.abs(duration) * sampleRate));
  grain.remaining = grain.length;
  grain.speed = Math.pow(2, pitch) * rate / sampleRate * Math.sign(duration);
  grain.age = Math.max(2, inputs[4] * (length - 4));
  grain.at = wrap(head - grain.age, length);
  grain.shape = inputs[7];
  const pan = p[3] > 0 ? Math.random() : 0.5;
  grain.left = Math.cos(pan * Math.PI / 2) * Math.SQRT2;
  grain.right = Math.sin(pan * Math.PI / 2) * Math.SQRT2;
};

let level = 1;
const readGrains = (frozen, drift) => {
  let active = 0;
  for (const grain of grains) {
    if (grain.remaining <= 0) continue;
    active += 1;
    const phase = 1 - grain.remaining / grain.length;
    const shape = envelope(phase, grain.shape);
    wet[0] += read(recording[0], grain.at, length) * shape * grain.left;
    wet[1] += read(recording[1], grain.at, length) * shape * grain.right;
    grain.at = wrap(grain.at + grain.speed * drift, length);
    if (synth && frozen) continue;
    grain.age += (frozen ? 0 : rate / sampleRate) - grain.speed * drift;
    grain.remaining -= 1;
    // Stop at the record head instead of wrapping into newly written audio.
    if (!frozen && (grain.age <= 1 || grain.age >= length - 1)) grain.remaining = 0;
  }
  level += (1 / Math.sqrt(Math.max(1, active * 0.5)) - level) * 0.001;
  wet[0] *= level;
  wet[1] *= level;
};

let slice = 0;
const readDelay = (frozen, drift, triggered) => {
  if (triggered) slice = 0;
  const period = Math.max(2 / rate, Math.min(length / rate, p[2]));
  const span = period * rate;
  const taps = Math.max(1, Math.floor(length / span));
  const back = Math.min(length - 2, span * (1 + Math.floor(inputs[4] * (taps - 1))));
  slice = (slice + 1 / (period * sampleRate)) % 1;
  const speed = Math.pow(2, pitch) * drift;
  const at = frozen ? head - back + slice * span * speed : head - back;
  // Two rotating heads crossfade for a classic, continuous delay pitch shift.
  const shift = (phase) => (speed - 1) * phase * Math.min(span, rate * 0.15);
  const other = (slice + 0.5) % 1;
  const blend = 0.5 - 0.5 * Math.cos(2 * Math.PI * slice);
  const shifted = Math.abs(speed - 1) > 0.00001 && !frozen;
  const first = at + shift(slice);
  const second = at + shift(other);
  const shape = inputs[7] <= 0 ? 1 : envelope(slice, inputs[7]);
  for (let channel = 0; channel < 2; channel += 1) {
    const ring = recording[channel];
    let value = shifted ? read(ring, first, length) * blend + read(ring, second, length) * (1 - blend) : read(ring, at, length);
    if (p[4] > 0 && !frozen) value = (value + read(ring, at - span * 0.618, length)) * 0.5;
    wet[channel] = value * shape;
  }
};

const playback = { grains: readGrains, delay: readDelay };
let mode = 'grains';
const selectPlayback = (duration) => {
  const next = duration === 0 ? 'delay' : 'grains';
  if (mode === next) return;
  clearGrains();
  slice = 0;
  mode = next;
};

const writeOutput = () => {
  const encodeWet = synth ? format.synthWet : unchanged;
  const encodeDry = synth ? format.synthDry : format.dry;
  for (let channel = 0; channel < 2; channel += 1) {
    feedback[channel] = Math.max(-2, Math.min(2, wet[channel]));
    out[channel] = encodeWet(wet[channel]);
    out[channel + 2] = encodeDry(dry[channel]);
  }
};

return () => {
  const frozen = inputs[3] > 0.5;
  const now = Number(patched[0]) + Number(patched[1]) * 2;
  configureRecording(frozen, now);
  prepareInput(now);
  recordInput(frozen);
  const drift = advanceDrift();
  const duration = inputs[5];
  const triggered = rising(0, inputs[2]);
  selectPlayback(duration);
  wet.fill(0);
  if (mode === 'grains' && triggered) startGrain(duration, frozen);
  playback[mode](frozen, drift, triggered);
  writeOutput();
};
`;
