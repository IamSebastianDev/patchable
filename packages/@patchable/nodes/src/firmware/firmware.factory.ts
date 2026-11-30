import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { firmware } from './firmware.manifest.js';
import { guardLoops } from './guard-loops.js';

const NAME = 'patchable-firmware';
/** As far as a signal goes either way: well past audio, and any pitch. */
const LIMIT = 10;
/**
 * As many rounds of its loops as the code gets for a block of 128 samples: more
 * than there is time for in earnest, and enough to fill a long memory at once.
 */
const ROUNDS = 1_000_000;
/** As long as what is kept may be, written down: it goes wherever the rack is saved. */
const KEPT = 65_536;
/** As many columns and bars as a screen has any use for. */
const COLUMNS = 256;
const BARS = 64;

/*
 * The code is compiled here, on the audio thread, where there is no page to
 * reach. Code that does not compile leaves what was running; code that throws is
 * set aside, with whatever it kept, until other code arrives. Either is said.
 * Staged code is run once, here, for the function that is then run per sample.
 * A loop that runs on is made to throw, as nothing outside could stop it.
 *
 * The loop over the samples is most of what a small program costs, so what stays
 * the same for a block is looked up ahead of it: the channel each input reads,
 * silence for one with nothing on it, the channel each output writes, and the
 * sample rate, which handed on from outside the block costs a little each time.
 * A rack runs dozens of these on the one audio thread.
 */
const source = processorSource({
  name: NAME,
  parameters: Object.fromEntries(
    Object.keys(firmware.inputs)
      .filter((port) => port.startsWith('p'))
      .map((port) => [port, 0]),
  ),
  start: `
    this.heard = new Array(8).fill(0);
    this.set = new Array(8).fill(0);
    this.out = new Array(4).fill(0);
    this.channels = new Array(8);
    this.silence = new Float32Array(128);
    // What is not a number is nothing, and the rest is kept within bounds.
    this.held = (value) => {
      if (!Number.isFinite(value)) return 0;
      return value > ${LIMIT} ? ${LIMIT} : value < -${LIMIT} ? -${LIMIT} : value;
    };
    this.high = [];
    // Kept the one list, so that code which holds on to it sees it change.
    this.patched = new Array(8).fill(false);
    this.patch = (now) => now?.forEach((value, port) => { this.patched[port] = value; });
    this.patch(options.processorOptions.patched);
    this.state = {};
    // What outlives this: handed in as it was last written, and said when it differs.
    this.keep = {};
    this.written = '{}';
    this.unsaid = 0;
    this.recall = (text) => {
      try {
        const held = JSON.parse(text);
        // The same object throughout, as code may hold on to it.
        Object.keys(this.keep).forEach((key) => delete this.keep[key]);
        Object.assign(this.keep, held);
        this.written = text;
      } catch {
        // What cannot be read is as good as nothing kept.
      }
    };
    if (options.processorOptions.keep !== undefined) this.recall(options.processorOptions.keep);
    // What there is to show, until it is handed over, and the text last handed.
    this.pending = undefined;
    this.told = undefined;
    this.since = 0;

    this.rising = (slot, value) => {
      const was = this.high[slot];
      this.high[slot] = value > 0.5;
      return this.high[slot] && !was;
    };
    this.show = (value) => { this.pending = { kind: 'text', value }; };
    this.plot = (a, b) => { this.pending = { kind: 'traces', a, b }; };
    this.bars = (values) => { this.pending = { kind: 'bars', values }; };

    // A column holds the lowest and highest of its share, so that none is lost.
    this.columns = (values, points) => {
      if (!values) return undefined;

      const columns = new Float32Array(points * 2);
      for (let column = 0; column < points; column += 1) {
        const from = Math.floor((column * values.length) / points);
        const to = Math.max(from + 1, Math.floor(((column + 1) * values.length) / points));
        let low = Infinity;
        let high = -Infinity;
        for (let at = from; at < to; at += 1) {
          const value = Number.isFinite(values[at]) ? values[at] : 0;
          low = Math.min(low, value);
          high = Math.max(high, value);
        }
        columns[column * 2] = low;
        columns[column * 2 + 1] = high;
      }

      return columns;
    };

    // What is pending as a view, or nothing where it is the text there already.
    this.view = ({ kind, value, a, b, values }) => {
      if (kind === 'text') {
        const text = String(value);
        if (text === this.told) return undefined;

        this.told = text;
        return { kind, text };
      }
      this.told = undefined;

      if (kind === 'bars') {
        const held = Float32Array.from(Array.prototype.slice.call(values ?? [], 0, ${BARS}),
          (level) => (level > 0 ? Math.min(1, level) : 0));
        return { kind, values: held };
      }

      const points = Math.min(${COLUMNS}, Math.max(a?.length ?? 0, b?.length ?? 0));
      return {
        kind, points, filled: points,
        a: this.columns(a, points), b: this.columns(b, points),
      };
    };
    this.rounds = 0;
    this.loop = () => {
      this.rounds += 1;
      if (this.rounds > ${ROUNDS}) throw new RangeError('a loop ran too long');
    };

    // Where a line of the code is, past the three lines written ahead of it.
    this.report = (error) => {
      const at = /<anonymous>:(\\d+):\\d+/.exec(error?.stack ?? '');
      const line = at ? Number(at[1]) - 3 : undefined;
      const message = error instanceof Error ? error.name + ': ' + error.message : String(error);
      this.port.postMessage({
        kind: 'fault',
        fault: error === undefined ? undefined : { message, line },
      });
    };

    this.compile = ({ code, staged }) => {
      try {
        const made = new Function(
          'inputs', 'p', 'out', 'state', 'sampleRate', 'rising', 'show', '__loop', 'plot', 'bars', 'patched', 'keep',
          '"use strict";\\n' + code,
        );
        this.rounds = 0;
        this.tick = staged
          ? made(
              this.heard, this.set, this.out, this.state, sampleRate, this.rising, this.show,
              this.loop, this.plot, this.bars,
              this.patched, this.keep)
          : made;
        this.report();
      } catch (error) {
        this.report(error);
      }
    };
    // There is none where what was written could not be read.
    if (options.processorOptions.code !== undefined) this.compile(options.processorOptions);
  `,
  hear: `
    if (data.keep !== undefined) this.recall(data.keep);
    else if (data.patched && data.code === undefined) this.patch(data.patched);
    else this.compile(data);
  `,
  block: `
    if (!this.tick) return !this.done;

    for (let port = 0; port < 8; port += 1) {
      this.set[port] = parameters['p' + (port + 1)][0];
      this.channels[port] = inputs[port][0] ?? this.silence;
    }

    this.rounds = 0;

    try {
      const { channels, heard, set, out, state, rising, show, loop, plot, bars, patched, keep, held } = this;
      const [[out1], [out2], [out3], [out4]] = outputs;
      const rate = sampleRate;

      for (let i = 0; i < 128; i += 1) {
        for (let port = 0; port < 8; port += 1) heard[port] = channels[port][i];
        out[0] = 0;
        out[1] = 0;
        out[2] = 0;
        out[3] = 0;

        const result = this.tick(
          heard, set, out, state, rate, rising, show, loop, plot, bars, patched, keep);
        if (typeof result === 'number') out[0] = result;

        out1[i] = held(out[0]);
        out2[i] = held(out[1]);
        out3[i] = held(out[2]);
        out4[i] = held(out[3]);
      }

      // What is kept is looked over some sixteen times a second, and said once it differs.
      this.unsaid += 128;
      if (this.unsaid >= sampleRate / 16) {
        this.unsaid = 0;
        const written = JSON.stringify(this.keep);
        if (written !== this.written && written.length <= ${KEPT}) {
          this.written = written;
          this.port.postMessage({ kind: 'keep', keep: written });
        }
      }

      // A display is handed what there is some thirty times a second at most.
      this.since += 128;
      if (this.pending && this.since >= sampleRate / 30) {
        const view = this.view(this.pending);
        if (view) this.port.postMessage(view);
        this.pending = undefined;
        this.since = 0;
      }
    } catch (error) {
      this.tick = undefined;
      this.state = {};
      this.report(error);
    }
  `,
});

export const createFirmware = processorNode({
  name: NAME,
  source,
  manifest: firmware,
  prepare: guardLoops,
});
