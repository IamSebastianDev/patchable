import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { soundExtension } from '../sample/sound-extension.js';
import { sampler } from './sampler.manifest.js';

const NAME = 'patchable-sampler';
/** As long as one recording may run, in seconds. */
const LONGEST = 30;

const { start, length, tune } = sampler.inputs;

/*
 * The sound is read between its samples, as fast as the pitch asks. The head
 * fades in and out at the ends of its part and as it is let go, so that nothing
 * clicks. Recording is taken in blocks and joined when it is over.
 */
const source = processorSource({
  name: NAME,
  parameters: { start: start.default, length: length.default, tune: tune.default, mode: 0 },
  start: `
    this.data = null;
    this.rate = sampleRate;
    this.at = 0;
    this.from = 0;
    this.to = 0;
    this.playing = false;
    this.level = 0;
    this.high = false;
    this.take = null;
    this.since = 0;
    this.told = '';

    this.finish = () => {
      const { blocks, length } = this.take;
      this.take = null;
      if (length < 128) return;

      const whole = new Float32Array(length);
      blocks.forEach((block, index) =>
        whole.set(block.subarray(0, Math.min(block.length, length - index * block.length)),
          index * block.length));
      this.port.postMessage({ take: whole }, [whole.buffer]);
    };
  `,
  hear: `
    this.data = data.sample;
    this.rate = data.rate;
    this.playing = false;
    this.level = 0;
  `,
  block: `
    const [trigger, pitch, startCv, input, record] = inputs.map((port) => port[0]);
    const mode = parameters.mode[0];
    const total = this.data?.length ?? 0;
    // The part there is to play, as the knobs and the CV have it at a sample.
    const part = (i) => {
      const opens = Math.min(0.999, Math.max(0, parameters.start[0] + (startCv?.[i] ?? 0)));
      const from = opens * total;
      return [from, Math.min(total, from + Math.max(64, parameters.length[0] * total))];
    };
    const fade = 96;

    for (let i = 0; i < 128; i += 1) {
      const recording = (record?.[i] ?? 0) > 0.5;
      if (recording) {
        this.take ??= { blocks: [], length: 0 };
        const place = this.take.length % 4096;
        if (place === 0) this.take.blocks.push(new Float32Array(4096));
        this.take.blocks[this.take.blocks.length - 1][place] = input?.[i] ?? 0;
        this.take.length += 1;
        if (this.take.length >= sampleRate * ${LONGEST}) this.finish();
      } else if (this.take) {
        this.finish();
      }

      const up = (trigger?.[i] ?? 0) > 0.5;
      if (up && !this.high && total) {
        [this.from, this.to] = part(i);
        this.at = mode === 2 ? this.to - 1 : this.from;
        this.playing = true;
        this.level = 0;
      }
      this.high = up;

      let value = 0;
      if (this.playing && total) {
        const whole = Math.floor(this.at);
        const next = Math.min(total - 1, whole + 1);
        value = this.data[whole] + (this.data[next] - this.data[whole]) * (this.at - whole);

        // A loop that is let go dies away where it is.
        const held = mode !== 1 || up;
        this.level = Math.max(0, Math.min(1, this.level + (held ? 1 : -1) / fade));
        const edge = Math.max(0, Math.min(1, (this.at - this.from) / fade, (this.to - this.at) / fade));
        value *= this.level * edge;

        const speed = Math.pow(2, (pitch?.[i] ?? 0) + parameters.tune[0] / 12) * this.rate / sampleRate;
        this.at += mode === 2 ? -speed : speed;

        if (mode === 1 && this.at >= this.to - 1) this.at = this.from;
        else if (this.at >= this.to - 1 || this.at < this.from) this.playing = false;
        if (!held && this.level === 0) this.playing = false;
      }
      outputs[0][0][i] = value;
    }

    // Where the part and the head are, for the waveform, when that changes.
    this.since += 128;
    if (total && this.since >= sampleRate / 30) {
      this.since = 0;
      const marks = part(0).map((place) => place / total);
      if (this.playing) marks.push(this.at / total);
      const told = marks.join();
      if (told !== this.told) {
        this.told = told;
        this.port.postMessage({ marks });
      }
    }
  `,
});

export const createSampler = processorNode({
  name: NAME,
  source,
  manifest: sampler,
  extend: soundExtension('None'),
});
