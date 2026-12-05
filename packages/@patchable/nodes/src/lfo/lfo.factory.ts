import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { lfo } from './lfo.manifest.js';

const NAME = 'patchable-lfo';
const { frequency, shape } = lfo.inputs;

const source = processorSource({
  name: NAME,
  parameters: { frequency: frequency.default, shape: shape.default },
  start: `
    this.phase = 0;
    this.reset = false;
    this.waves = [
      (at) => Math.sin(2 * Math.PI * at),
      (at) => 1 - 4 * Math.abs(((at + 0.25) % 1) - 0.5),
      (at) => 2 * ((at + 0.5) % 1) - 1,
      // A square with its corners rounded off.
      (at) => Math.tanh(6 * Math.sin(2 * Math.PI * at)) / Math.tanh(6),
    ];
  `,
  block: `
    const [[reset], [octaves]] = inputs;
    const [[out], [positive]] = outputs;
    const place = parameters.shape[0] * (this.waves.length - 1);
    const from = Math.min(this.waves.length - 2, Math.floor(place));
    const mix = place - from;

    for (let i = 0; i < out.length; i += 1) {
      const resetting = reset !== undefined && reset[i] > 0.5;
      if (resetting && !this.reset) this.phase = 0;
      this.reset = resetting;

      const wave = this.waves[from](this.phase) * (1 - mix) + this.waves[from + 1](this.phase) * mix;
      out[i] = wave;
      positive[i] = (wave + 1) / 2;

      const hz = Math.min(1000, parameters.frequency[0] * 2 ** (octaves?.[i] ?? 0));
      this.phase = (this.phase + hz / sampleRate) % 1;
    }
  `,
});

export const createLfo = processorNode({ name: NAME, source, manifest: lfo });
