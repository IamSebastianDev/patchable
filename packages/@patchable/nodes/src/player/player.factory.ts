import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { player } from './player.manifest.js';

const NAME = 'patchable-player';
const { start, length, tune } = player.inputs;

/*
 * The sound is read between its samples, as fast as the pitch asks. The head
 * fades in and out at the ends of its part and as it is let go, so that nothing
 * clicks. A live sound is read from where its oldest was as the part began, so
 * that the part does not slide on while it plays.
 */
const source = processorSource({
  name: NAME,
  parameters: { start: start.default, length: length.default, tune: tune.default, mode: 0 },
  start: `
    this.link = options.processorOptions.linked;
    this.me = {};
    this.version = -1;
    this.at = 0;
    this.from = 0;
    this.to = 0;
    this.base = 0;
    this.playing = false;
    this.level = 0;
    this.high = false;
    this.since = 0;
  `,
  hear: `this.link = data.link;`,
  block: `
    const sound = globalThis.patchableSounds?.get(this.link);
    if (this.done) sound?.marks.delete(this.me);
    if (!sound) return !this.done;

    if (sound.version !== this.version) {
      this.version = sound.version;
      this.playing = false;
    }
    const [trigger, pitch, startCv] = inputs.map((port) => port[0]);
    const mode = parameters.mode[0];
    const total = sound.length;
    // The part there is to play, as the knobs and the CV have it at a sample.
    const part = (i) => {
      const opens = Math.min(0.999, Math.max(0, parameters.start[0] + (startCv?.[i] ?? 0)));
      const from = opens * total;
      return [from, Math.min(total, from + Math.max(64, parameters.length[0] * total))];
    };
    const fade = 96;
    const rate = sound.rate / sampleRate;

    for (let i = 0; i < 128; i += 1) {
      const up = (trigger?.[i] ?? 0) > 0.5;
      if (up && !this.high) {
        [this.from, this.to] = part(i);
        this.base = sound.live ? sound.head : 0;
        this.at = mode === 2 ? this.to - 1 : this.from;
        this.playing = true;
        this.level = 0;
      }
      this.high = up;

      let left = 0;
      let right = 0;
      if (this.playing) {
        const whole = Math.floor(this.at);
        const between = this.at - whole;
        const first = (this.base + whole) % total;
        const next = (this.base + Math.min(total - 1, whole + 1)) % total;

        // A loop that is let go dies away where it is.
        const held = mode !== 1 || up;
        this.level = Math.max(0, Math.min(1, this.level + (held ? 1 : -1) / fade));
        const edge = Math.max(0, Math.min(1, (this.at - this.from) / fade, (this.to - this.at) / fade));
        const loud = this.level * edge;
        left = (sound.left[first] + (sound.left[next] - sound.left[first]) * between) * loud;
        right = (sound.right[first] + (sound.right[next] - sound.right[first]) * between) * loud;

        const speed = Math.pow(2, (pitch?.[i] ?? 0) + parameters.tune[0] / 12) * rate;
        this.at += mode === 2 ? -speed : speed;

        if (mode === 1 && this.at >= this.to - 1) this.at = this.from;
        else if (this.at >= this.to - 1 || this.at < this.from) this.playing = false;
        if (!held && this.level === 0) this.playing = false;
      }
      outputs[0][0][i] = left;
      outputs[1][0][i] = right;
    }

    // Where the part and the head are, for whoever draws the sound.
    this.since += 128;
    if (this.since >= sampleRate / 30) {
      this.since = 0;
      const marks = part(0).map((place) => place / total);
      if (this.playing) marks.push(this.at / total);
      sound.marks.set(this.me, marks);
    }
  `,
});

export const createPlayer = processorNode({ name: NAME, source, manifest: player });
