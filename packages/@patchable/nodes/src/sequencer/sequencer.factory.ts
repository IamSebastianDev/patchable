import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { sequencer } from './sequencer.manifest.js';

const NAME = 'patchable-sequencer';
/** How long its own clock waits for an outside one at the start, in seconds. */
const WAIT = 0.02;
/** How long an outside clock may be quiet before its own takes over again. */
const QUIET = 4;

const { length, ticks, tempo, gateLength, swing } = sequencer.inputs;

const source = processorSource({
  name: NAME,
  parameters: {
    length: length.default,
    ticks: ticks.default,
    tempo: tempo.default,
    gateLength: gateLength.default,
    swing: swing.default,
  },
  start: `
    this.step = 0;
    this.started = false;
    this.late = false;
    this.high = false;
    this.reset = false;
    this.phase = 0;
    this.since = ${QUIET - WAIT};
  `,
  block: `
    const [[clock], [reset], [run]] = inputs;
    const [[position], [gate], [double]] = outputs;
    const count = Math.max(1, Math.round(parameters.length[0]));
    const period = 60 / (parameters.tempo[0] * Math.max(1, Math.round(parameters.ticks[0])));
    // Of each pair of its own steps the first is the longer, as far as it swings.
    const lean = 0.5 * parameters.swing[0];
    const span = () => period * (this.late ? 1 - lean : 1 + lean);
    const advance = () => {
      this.late = this.started && !this.late;
      this.step = this.started ? (this.step + 1) % count : 0;
      this.started = true;
    };

    for (let i = 0; i < position.length; i += 1) {
      const running = run === undefined || run[i] > 0.5;
      const ticking = clock !== undefined && clock[i] > 0.5;
      const resetting = reset !== undefined && reset[i] > 0.5;

      const restarting = resetting && !this.reset;

      if (restarting) {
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
        if (!this.started || this.phase >= span()) {
          this.phase = this.started ? this.phase - span() : 0;
          advance();
        }
        this.phase += 1 / sampleRate;
      }

      const length = parameters.gateLength[0];
      const through = this.phase / span();
      // A sample of rest as it starts over, so that the first step has its own edge.
      const sounding = running && this.started && !restarting;
      position[i] = this.started ? this.step : -1;
      gate[i] = sounding && (own ? through <= length : ticking) ? 1 : 0;
      double[i] = sounding && (own ? (through * 2) % 1 <= length : ticking) ? 1 : 0;
    }
  `,
});

export const createSequencer = processorNode({ name: NAME, source, manifest: sequencer });
