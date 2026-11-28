import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { scatter } from './scatter.manifest.js';

const NAME = 'patchable-scatter';
const { density, span } = scatter.inputs;

const source = processorSource({
  name: NAME,
  parameters: { density: density.default, span: span.default },
  start: `
    this.wait = 0;
    this.pulse = 0;
  `,
  block: `
    const [densityCv, spanCv] = inputs.map((port) => port[0]);
    const wanted = Math.min(1, Math.max(-1, parameters.density[0] + (densityCv?.[0] ?? 0)));
    const against = Math.min(1, Math.max(0, parameters.span[0] + (spanCv?.[0] ?? 0)));
    const amount = Math.max(0, Math.abs(wanted) - 0.05) / 0.95;
    const within = amount * amount * 24;
    const interval = within > 0
      ? Math.max(48, (0.01 * Math.pow(100, against) * sampleRate) / within)
      : Infinity;

    for (let i = 0; i < 128; i += 1) {
      // With none wanted, the first of the next comes at once.
      this.wait = interval === Infinity ? 0 : this.wait - 1;
      if (interval !== Infinity && this.wait <= 0) {
        this.pulse = 24;
        // Never so soon that one pulse runs into the next.
        this.wait = wanted > 0 ? Math.max(48, -Math.log(1 - Math.random()) * interval) : interval;
      }
      outputs[0][0][i] = this.pulse > 0 ? 1 : 0;
      this.pulse -= 1;
    }
  `,
});

export const createScatter = processorNode({ name: NAME, source, manifest: scatter });
