import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { scope } from './scope.manifest.js';

const NAME = 'patchable-scope';
/** As many columns as a screen has any use for. */
const COLUMNS = 256;

const { time, trigger } = scope.inputs;

/*
 * A sweep is taken down as the lowest and highest of each column, so that a wave
 * faster than the columns shows as a band rather than as noise. A look is handed
 * over some thirty times a second at the most: a finished sweep, or, where one
 * takes longer than that, what there is of it.
 */
const source = processorSource({
  name: NAME,
  parameters: { time: time.default, trigger: trigger.default },
  start: `
    this.at = -1;
    this.waited = 0;
    this.last = 0;
    this.since = 0;
    this.total = 0;
    this.columns = [new Float32Array(${COLUMNS * 2}), new Float32Array(${COLUMNS * 2})];
    this.patched = [false, false];
  `,
  block: `
    const channels = [inputs[0][0], inputs[1][0]];
    const total = Math.max(1, Math.round(parameters.time[0] * sampleRate));
    const points = Math.min(${COLUMNS}, total);
    const level = parameters.trigger[0];
    const interval = sampleRate / 30;
    const patience = Math.max(total, sampleRate / 10);
    const hand = (filled) => {
      const [a, b] = this.columns.map((column, channel) =>
        this.patched[channel] ? column.slice(0, points * 2) : undefined);
      this.port.postMessage({ kind: 'traces', points, filled, a, b });
      this.since = 0;
    };

    // Another width of screen starts afresh.
    if (total !== this.total) {
      this.total = total;
      this.at = -1;
      this.waited = 0;
    }

    for (let i = 0; i < 128; i += 1) {
      const first = channels[0] === undefined ? 0 : channels[0][i];
      this.since += 1;

      if (this.at < 0) {
        this.waited += 1;
        if ((this.last < level && first >= level) || this.waited > patience) this.at = 0;
      }
      this.last = first;
      if (this.at < 0) continue;

      const column = Math.floor((this.at * points) / total);
      const opens = this.at === 0 || column !== Math.floor(((this.at - 1) * points) / total);
      for (let channel = 0; channel < 2; channel += 1) {
        const value = channels[channel] === undefined ? 0 : channels[channel][i];
        const held = this.columns[channel];
        this.patched[channel] = channels[channel] !== undefined;
        held[column * 2] = opens ? value : Math.min(held[column * 2], value);
        held[column * 2 + 1] = opens ? value : Math.max(held[column * 2 + 1], value);
      }
      this.at += 1;

      if (this.at >= total) {
        if (this.since >= interval || total > interval) hand(points);
        this.at = -1;
        this.waited = 0;
      } else if (total > interval && this.since >= interval) {
        hand(column + 1);
      }
    }
  `,
});

export const createScope = processorNode({ name: NAME, source, manifest: scope });
