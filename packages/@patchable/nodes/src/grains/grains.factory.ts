import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { grains } from './grains.manifest.js';

const NAME = 'patchable-grains';
/** How many pieces can sound at once. */
const MOST = 48;

const parameters = Object.fromEntries(
  Object.entries(grains.inputs).flatMap(([name, port]) =>
    port.type === 'value' ? [[name, port.default]] : [],
  ),
);

/*
 * A live sound is read behind the head that writes it, never so close that a
 * piece would run into it. The more pieces sound at once, the quieter each is.
 */
const source = processorSource({
  name: NAME,
  parameters,
  start: `
    this.link = options.processorOptions.linked;
    this.me = {};
    this.version = -1;
    this.pieces = Array.from({ length: ${MOST} }, () => ({ left: 0 }));
    this.high = false;
    this.level = 1;
    this.since = 0;

    // A new piece, from where the knobs say, if one is free to be it.
    this.spawn = (sound, position, size, speed, spread) => {
      const piece = this.pieces.find((other) => other.left <= 0);
      if (!piece) return;

      const length = Math.round(size * sampleRate);
      const span = length * speed;
      const total = sound.length;
      const jitter = (Math.random() - 0.5) * 0.01 * sampleRate;
      if (!sound.live) {
        const room = Math.max(0, total - span);
        piece.at = Math.min(room, Math.max(0, position * room + jitter));
      } else {
        // Far enough behind the head not to run into it, nor to be overrun.
        const near = 128 + (sound.frozen ? span : Math.max(0, span - length));
        const far = Math.max(near, total - 128 - (sound.frozen ? 0 : length));
        const back = Math.min(far, Math.max(near, near + position * (far - near) + jitter));
        piece.at = (sound.head - back + total) % total;
      }
      const pan = (Math.random() * 2 - 1) * spread;
      piece.gainLeft = Math.cos((pan + 1) * Math.PI / 4);
      piece.gainRight = Math.sin((pan + 1) * Math.PI / 4);
      piece.speed = speed;
      piece.length = length;
      piece.left = length;
    };
  `,
  hear: `this.link = data.link;`,
  block: `
    const sound = globalThis.patchableSounds?.get(this.link);
    if (this.done) sound?.marks.delete(this.me);
    if (!sound) return !this.done;

    if (sound.version !== this.version) {
      this.version = sound.version;
      for (const piece of this.pieces) piece.left = 0;
    }
    const [trigger, pitch, positionCv, sizeCv, textureCv, spreadCv] = inputs.map((port) => port[0]);
    const within = (value) => Math.min(1, Math.max(0, value));
    const knob = (name) => parameters[name][0];
    const total = sound.length;
    const rate = sound.rate / sampleRate;
    const spread = within(knob('spread') + (spreadCv?.[0] ?? 0));
    const texture = within(knob('texture') + (textureCv?.[0] ?? 0));
    // Where the edges of a piece end: hard, then a triangle, then rounded.
    const ramp = 0.02 + Math.min(0.5, texture) * 0.96;
    const round = Math.max(0, texture - 0.5) * 2;

    for (let i = 0; i < 128; i += 1) {
      const up = (trigger?.[i] ?? 0) > 0.5;
      if (up && !this.high) {
        const position = within(knob('position') + (positionCv?.[i] ?? 0));
        const size = 0.01 * Math.pow(100, within(knob('size') + (sizeCv?.[i] ?? 0)));
        const speed = Math.pow(2, (pitch?.[i] ?? 0) + knob('tune') / 12) * rate;
        this.spawn(sound, position, size, speed, spread);
      }
      this.high = up;

      let left = 0;
      let right = 0;
      let sounding = 0;
      for (const piece of this.pieces) {
        if (piece.left <= 0) continue;

        sounding += 1;
        const phase = 1 - piece.left / piece.length;
        let shape = Math.min(1, Math.min(phase, 1 - phase) / ramp);
        if (round > 0) shape += (0.5 - 0.5 * Math.cos(2 * Math.PI * phase) - shape) * round;

        const whole = Math.floor(piece.at);
        const between = piece.at - whole;
        const next = (whole + 1) % total;
        left += (sound.left[whole] + (sound.left[next] - sound.left[whole]) * between) * shape * piece.gainLeft;
        right += (sound.right[whole] + (sound.right[next] - sound.right[whole]) * between) * shape * piece.gainRight;

        piece.at = (piece.at + piece.speed) % total;
        piece.left -= 1;
      }
      // Eased, so that a piece coming or going is not heard in the others.
      this.level += (1 / Math.sqrt(Math.max(1, sounding * 0.6)) - this.level) * 0.001;
      outputs[0][0][i] = left * this.level;
      outputs[1][0][i] = right * this.level;
    }

    // A mark for where pieces come from and one for each, for whoever draws it.
    this.since += 128;
    if (this.since >= sampleRate / 30) {
      this.since = 0;
      const position = within(knob('position') + (positionCv?.[0] ?? 0));
      const marks = [sound.live ? 1 - position : position];
      const oldest = sound.live ? sound.head : 0;
      for (const piece of this.pieces) {
        if (piece.left > 0 && marks.length < 16) marks.push(((piece.at - oldest + total) % total) / total);
      }
      sound.marks.set(this.me, marks);
    }
  `,
});

export const createGrains = processorNode({ name: NAME, source, manifest: grains });
