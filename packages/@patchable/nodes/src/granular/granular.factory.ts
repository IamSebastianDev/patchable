import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { soundExtension } from '../sample/sound-extension.js';
import { granular } from './granular.manifest.js';

const NAME = 'patchable-granular';
/** How many pieces can sound at once, and how many columns the live sound is drawn in. */
const GRAINS = 48;
const COLUMNS = 256;
/** How much of the live input is held, in seconds. */
const HELD = 8;

const parameters = Object.fromEntries(
  Object.entries(granular.inputs).flatMap(([name, port]) =>
    port.type === 'value' ? [[name, port.default]] : [],
  ),
);

/*
 * The live input goes round a ring, which the pieces read behind the head that
 * writes it, never so close that they would run into it. A sound from the library
 * is read where it lies. The room is four echoes of unlike lengths, smeared by
 * two more.
 */
const source = processorSource({
  name: NAME,
  parameters,
  start: `
    this.size = sampleRate * ${HELD};
    this.ring = [new Float32Array(this.size), new Float32Array(this.size)];
    this.head = 0;
    this.sound = null;
    this.rate = sampleRate;
    this.grains = Array.from({ length: ${GRAINS} }, () => ({ left: 0 }));
    this.wait = 0;
    this.high = false;
    this.wetLeft = 0;
    this.wetRight = 0;
    this.columns = new Float32Array(${COLUMNS * 2});
    this.column = 0;
    this.since = 0;

    const line = (ms) => ({ data: new Float32Array(Math.round(sampleRate * ms / 1000)), at: 0, low: 0 });
    this.rooms = [[29.7, 37.1, 41.1, 43.7], [30.9, 36.2, 42.3, 44.9]].map((times) => times.map(line));
    this.smears = [[5, 1.7], [5.3, 1.9]].map((times) => times.map(line));
    this.room = (side, input) => {
      let out = 0;
      for (const comb of this.rooms[side]) {
        const heard = comb.data[comb.at];
        comb.low += (heard - comb.low) * 0.6;
        comb.data[comb.at] = input + comb.low * 0.8;
        comb.at = (comb.at + 1) % comb.data.length;
        out += heard * 0.25;
      }
      for (const pass of this.smears[side]) {
        const heard = pass.data[pass.at];
        pass.data[pass.at] = out + heard * 0.5;
        pass.at = (pass.at + 1) % pass.data.length;
        out = heard - out * 0.5;
      }
      return out;
    };

    // A new piece, from where the knobs say, if one is free to be it.
    this.spawn = (position, size, speed, spread, frozen) => {
      const grain = this.grains.find((other) => other.left <= 0);
      if (!grain) return;

      const length = Math.round(size * sampleRate);
      const span = length * speed;
      const jitter = (Math.random() - 0.5) * 0.01 * sampleRate;
      if (this.sound) {
        const room = Math.max(0, this.sound.length - span);
        grain.at = Math.min(room, Math.max(0, position * room + jitter));
      } else {
        // Far enough behind the head not to run into it, nor to be overrun.
        const near = 128 + (frozen ? span : Math.max(0, span - length));
        const far = Math.max(near, this.size - 128 - (frozen ? 0 : length));
        const back = Math.min(far, Math.max(near, near + position * (far - near) + jitter));
        grain.at = (this.head - back + this.size) % this.size;
      }
      const pan = (Math.random() * 2 - 1) * spread;
      grain.gainLeft = Math.cos((pan + 1) * Math.PI / 4);
      grain.gainRight = Math.sin((pan + 1) * Math.PI / 4);
      grain.speed = speed;
      grain.length = length;
      grain.left = length;
    };
  `,
  hear: `
    this.sound = data.sample;
    this.rate = data.rate;
    for (const grain of this.grains) grain.left = 0;
  `,
  block: `
    const [inLeft, inRight, trigger, freeze, pitch, positionCv, sizeCv, densityCv, textureCv, blendCv] =
      inputs.map((port) => port[0]);
    const within = (value) => Math.min(1, Math.max(0, value));
    const knob = (name) => parameters[name][0];

    const position = within(knob('position') + (positionCv?.[0] ?? 0));
    // A hundredth of a second to one second, by the same ratio all the way.
    const size = 0.01 * Math.pow(100, within(knob('size') + (sizeCv?.[0] ?? 0)));
    const density = Math.min(1, Math.max(-1, knob('density') + (densityCv?.[0] ?? 0)));
    const texture = within(knob('texture') + (textureCv?.[0] ?? 0));
    const blend = within(knob('blend') + (blendCv?.[0] ?? 0));
    const feedback = knob('feedback');
    const spread = knob('spread');
    const reverb = knob('reverb');

    // So many pieces at once, on average: none in the middle of the knob.
    const amount = Math.max(0, Math.abs(density) - 0.05) / 0.95;
    const overlap = amount * amount * 24;
    const interval = overlap > 0 ? Math.max(48, (size * sampleRate) / overlap) : Infinity;
    const level = 1 / Math.sqrt(Math.max(1, overlap * 0.6));
    // Where the edges of a piece end: hard, then a triangle, then rounded.
    const ramp = 0.02 + Math.min(0.5, texture) * 0.96;
    const round = Math.max(0, texture - 0.5) * 2;
    const source = this.sound;
    const total = source ? source.length : this.size;

    for (let i = 0; i < 128; i += 1) {
      const frozen = (freeze?.[i] ?? 0) > 0.5;
      const dryLeft = inLeft?.[i] ?? 0;
      const dryRight = inRight?.[i] ?? 0;
      const speed = Math.pow(2, (pitch?.[i] ?? 0) + knob('tune') / 12) *
        (source ? this.rate / sampleRate : 1);
      const up = (trigger?.[i] ?? 0) > 0.5;
      if (up && !this.high) this.spawn(position, size, speed, spread, frozen);
      this.high = up;

      this.wait -= 1;
      if (interval !== Infinity && this.wait <= 0) {
        this.spawn(position, size, speed, spread, frozen);
        // At random times above the middle, at even ones below it.
        this.wait = density > 0 ? -Math.log(1 - Math.random()) * interval : interval;
      }

      let left = 0;
      let right = 0;
      for (const grain of this.grains) {
        if (grain.left <= 0) continue;

        const phase = 1 - grain.left / grain.length;
        let shape = Math.min(1, Math.min(phase, 1 - phase) / ramp);
        if (round > 0) shape += (0.5 - 0.5 * Math.cos(2 * Math.PI * phase) - shape) * round;

        const whole = Math.floor(grain.at);
        const part = grain.at - whole;
        const next = (whole + 1) % total;
        const first = source ? source : this.ring[0];
        const second = source ? source : this.ring[1];
        left += (first[whole] + (first[next] - first[whole]) * part) * shape * grain.gainLeft;
        right += (second[whole] + (second[next] - second[whole]) * part) * shape * grain.gainRight;

        grain.at = (grain.at + grain.speed) % total;
        grain.left -= 1;
      }
      left *= level;
      right *= level;

      if (!frozen) {
        this.ring[0][this.head] = dryLeft + Math.tanh(this.wetLeft) * feedback * 0.9;
        this.ring[1][this.head] = dryRight + Math.tanh(this.wetRight) * feedback * 0.9;
        // The drawing of the ring is kept up as it is written.
        const column = Math.floor((this.head * ${COLUMNS}) / this.size);
        const value = this.ring[0][this.head];
        if (column !== this.column) {
          this.column = column;
          this.columns[column * 2] = value;
          this.columns[column * 2 + 1] = value;
        } else {
          this.columns[column * 2] = Math.min(this.columns[column * 2], value);
          this.columns[column * 2 + 1] = Math.max(this.columns[column * 2 + 1], value);
        }
        this.head = (this.head + 1) % this.size;
      }

      this.wetLeft = left;
      this.wetRight = right;
      // Pieces in step, and a room that rings, can add up: a soft limit holds them.
      const wetLeft = 2 * Math.tanh((left + this.room(0, left * 0.3) * reverb) / 2);
      const wetRight = 2 * Math.tanh((right + this.room(1, right * 0.3) * reverb) / 2);
      outputs[0][0][i] = dryLeft * (1 - blend) + wetLeft * blend;
      outputs[1][0][i] = dryRight * (1 - blend) + wetRight * blend;
    }

    // A mark for each piece sounding and one for where they come from.
    this.since += 128;
    if (this.since < sampleRate / 30) return !this.done;
    this.since = 0;

    const across = (at) => source
      ? at / total
      : 1 - ((this.head - at + this.size) % this.size) / this.size;
    const marks = [source ? position : 1 - position];
    for (const grain of this.grains) if (grain.left > 0 && marks.length < 16) marks.push(across(grain.at));
    if (source) {
      this.port.postMessage({ marks });
    } else {
      // The ring from the oldest to the newest, which is at the right.
      const from = (this.column + 1) % ${COLUMNS};
      const peaks = new Float32Array(${COLUMNS * 2});
      peaks.set(this.columns.subarray(from * 2));
      peaks.set(this.columns.subarray(0, from * 2), (${COLUMNS} - from) * 2);
      this.port.postMessage({ marks, peaks }, [peaks.buffer]);
    }
  `,
});

export const createGranular = processorNode({
  name: NAME,
  source,
  manifest: granular,
  extend: soundExtension('Live input'),
});
