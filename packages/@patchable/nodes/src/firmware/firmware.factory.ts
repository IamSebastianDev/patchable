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

/*
 * The code is compiled here, on the audio thread, where there is no page to
 * reach. Code that does not compile leaves what was running; code that throws is
 * set aside, with whatever it kept, until other code arrives. Either is said.
 * Staged code is run once, here, for the function that is then run per sample.
 * A loop that runs on is made to throw, as nothing outside could stop it.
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
    this.high = [];
    this.state = {};
    this.shown = undefined;
    this.told = undefined;
    this.since = 0;

    this.rising = (slot, value) => {
      const was = this.high[slot];
      this.high[slot] = value > 0.5;
      return this.high[slot] && !was;
    };
    this.show = (value) => { this.shown = value; };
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
          'inputs', 'p', 'out', 'state', 'sampleRate', 'rising', 'show', '__loop',
          '"use strict";\\n' + code,
        );
        this.rounds = 0;
        this.tick = staged
          ? made(
              this.heard, this.set, this.out, this.state, sampleRate, this.rising, this.show,
              this.loop)
          : made;
        this.report();
      } catch (error) {
        this.report(error);
      }
    };
    // There is none where what was written could not be read.
    if (options.processorOptions.code !== undefined) this.compile(options.processorOptions);
  `,
  hear: `this.compile(data);`,
  block: `
    if (!this.tick) return !this.done;

    for (let port = 0; port < 8; port += 1) this.set[port] = parameters['p' + (port + 1)][0];

    this.rounds = 0;

    try {
      for (let i = 0; i < 128; i += 1) {
        for (let port = 0; port < 8; port += 1) this.heard[port] = inputs[port][0]?.[i] ?? 0;
        this.out.fill(0);

        const result = this.tick(
          this.heard, this.set, this.out, this.state, sampleRate, this.rising, this.show,
          this.loop);
        if (typeof result === 'number') this.out[0] = result;

        for (let port = 0; port < 4; port += 1) {
          const value = this.out[port];
          outputs[port][0][i] = Number.isFinite(value)
            ? Math.max(-${LIMIT}, Math.min(${LIMIT}, value))
            : 0;
        }
      }

      // Text is handed over when it changes, some thirty times a second at most.
      this.since += 128;
      if (this.shown !== this.told && this.since >= sampleRate / 30) {
        this.port.postMessage({ kind: 'text', text: String(this.shown) });
        this.told = this.shown;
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
