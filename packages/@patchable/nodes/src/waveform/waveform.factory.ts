import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { waveform } from './waveform.manifest.js';

const NAME = 'patchable-waveform';
/** As many columns as a screen has any use for. */
const COLUMNS = 256;

/*
 * A few columns are worked out for each block, round and round, so that even a
 * long sound costs little at a time. One that does not change is gone over once.
 */
const source = processorSource({
  name: NAME,
  start: `
    this.link = options.processorOptions.linked;
    this.columns = new Float32Array(${COLUMNS * 2});
    this.next = 0;
    this.left = 0;
    this.version = -1;
    this.since = 0;
    this.told = '';
  `,
  hear: `this.link = data.link;`,
  block: `
    const sound = globalThis.patchableSounds?.get(this.link);
    if (!sound) return !this.done;

    if (sound.version !== this.version) {
      this.version = sound.version;
      this.columns.fill(0);
      this.next = 0;
      this.left = ${COLUMNS};
      this.told = '';
    }
    const total = sound.length;
    const turns = sound.live ? 8 : Math.min(4, this.left);
    for (let turn = 0; turn < turns; turn += 1) {
      const from = Math.floor((this.next * total) / ${COLUMNS});
      const to = Math.floor(((this.next + 1) * total) / ${COLUMNS});
      let low = 0;
      let high = 0;
      for (let at = from; at < to; at += 1) {
        const value = sound.left[at];
        if (value < low) low = value;
        if (value > high) high = value;
      }
      this.columns[this.next * 2] = low;
      this.columns[this.next * 2 + 1] = high;
      this.next = (this.next + 1) % ${COLUMNS};
      this.left = Math.max(0, this.left - 1);
    }

    this.since += 128;
    if (this.since < sampleRate / 30) return !this.done;
    this.since = 0;

    const marks = [...sound.marks.values()].flat().slice(0, 16);
    // What stands still and is drawn already is not said again.
    const said = marks.join() + ':' + this.left;
    if (!sound.live && said === this.told) return !this.done;
    this.told = said;

    // The oldest of a live sound is where it is written next.
    const first = sound.live ? (Math.floor((sound.head * ${COLUMNS}) / total) + 1) % ${COLUMNS} : 0;
    const peaks = new Float32Array(${COLUMNS * 2});
    peaks.set(this.columns.subarray(first * 2));
    peaks.set(this.columns.subarray(0, first * 2), (${COLUMNS} - first) * 2);
    this.port.postMessage(
      { kind: 'traces', points: ${COLUMNS}, filled: ${COLUMNS}, a: peaks, b: undefined, marks },
      [peaks.buffer],
    );
  `,
});

export const createWaveform = processorNode({ name: NAME, source, manifest: waveform });
