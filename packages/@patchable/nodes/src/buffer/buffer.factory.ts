import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { soundExtension } from '../sample/sound-extension.js';
import { buffer } from './buffer.manifest.js';

const NAME = 'patchable-buffer';
/** How much of a live input is held, and how long one recording may run, in seconds. */
const HELD = 8;
const LONGEST = 30;

/*
 * The sound lies in the scope every processor of a context shares, under its id:
 * readers look at it where it is, and nothing is copied. While it is live, `head`
 * is where the oldest of it is and the next is written.
 */
const source = processorSource({
  name: NAME,
  start: `
    const size = sampleRate * ${HELD};
    this.id = options.processorOptions.soundId;
    this.ring = [new Float32Array(size), new Float32Array(size)];
    this.sound = {
      left: this.ring[0], right: this.ring[1], length: size, rate: sampleRate,
      head: 0, live: true, frozen: false, version: 0, marks: new Map(),
    };
    (globalThis.patchableSounds ??= new Map()).set(this.id, this.sound);
    this.take = null;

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
    const { sample, rate } = data;
    const sound = this.sound;
    sound.live = !sample;
    sound.left = sample ?? this.ring[0];
    sound.right = sample ?? this.ring[1];
    sound.length = sound.left.length;
    sound.rate = sample ? rate : sampleRate;
    sound.head = 0;
    sound.version += 1;
  `,
  block: `
    if (this.done) globalThis.patchableSounds.delete(this.id);

    const [left, right, freeze, record] = inputs.map((port) => port[0]);
    const sound = this.sound;

    for (let i = 0; i < 128; i += 1) {
      if ((record?.[i] ?? 0) > 0.5) {
        this.take ??= { blocks: [], length: 0 };
        const place = this.take.length % 4096;
        if (place === 0) this.take.blocks.push(new Float32Array(4096));
        this.take.blocks[this.take.blocks.length - 1][place] = left?.[i] ?? 0;
        this.take.length += 1;
        if (this.take.length >= sampleRate * ${LONGEST}) this.finish();
      } else if (this.take) {
        this.finish();
      }

      sound.frozen = (freeze?.[i] ?? 0) > 0.5;
      if (!sound.live || sound.frozen) continue;

      this.ring[0][sound.head] = left?.[i] ?? 0;
      this.ring[1][sound.head] = (right ?? left)?.[i] ?? 0;
      sound.head = (sound.head + 1) % sound.length;
    }
  `,
});

export const createBuffer = processorNode({
  name: NAME,
  source,
  manifest: buffer,
  extend: soundExtension('Live input'),
});
