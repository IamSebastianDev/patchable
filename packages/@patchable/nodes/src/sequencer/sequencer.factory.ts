import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { sequencer } from './sequencer.manifest.js';

const NAME = 'patchable-sequencer';
/** How long its own clock waits for an outside one at the start, in seconds. */
const WAIT = 0.02;
/** How long an outside clock may be quiet before its own takes over again. */
const QUIET = 4;

const { length, ticks, tempo, gateLength } = sequencer.inputs;

const source = processorSource({
  name: NAME,
  parameters: {
    length: length.default,
    ticks: ticks.default,
    tempo: tempo.default,
    gateLength: gateLength.default,
  },
  start: `
    this.step = 0;
    this.started = false;
    this.high = false;
    this.reset = false;
    this.phase = 0;
    this.since = ${QUIET - WAIT};
  `,
  block: `
    const [[clock], [reset], [run]] = inputs;
    const [[position], [gate]] = outputs;
    const count = Math.max(1, Math.round(parameters.length[0]));
    const period = 60 / (parameters.tempo[0] * Math.max(1, Math.round(parameters.ticks[0])));
    const advance = () => {
      this.step = this.started ? (this.step + 1) % count : 0;
      this.started = true;
    };

    for (let i = 0; i < position.length; i += 1) {
      const running = run === undefined || run[i] > 0.5;
      const ticking = clock !== undefined && clock[i] > 0.5;
      const resetting = reset !== undefined && reset[i] > 0.5;

      if (resetting && !this.reset) {
        this.step = 0;
        this.started = false;
        this.phase = 0;
      }
      this.reset = resetting;

      this.since += 1 / sampleRate;
      if (ticking && !this.high) {
        this.since = 0;
        if (running) advance();
      }
      this.high = ticking;

      const own = this.since >= ${QUIET};
      if (own && running) {
        if (!this.started || this.phase >= period) {
          this.phase = this.started ? this.phase - period : 0;
          advance();
        }
        this.phase += 1 / sampleRate;
      }

      const open = own ? this.phase <= period * parameters.gateLength[0] : ticking;
      position[i] = this.started ? this.step : -1;
      gate[i] = running && this.started && open ? 1 : 0;
    }
  `,
});

export const createSequencer = processorNode({ name: NAME, source, manifest: sequencer });
