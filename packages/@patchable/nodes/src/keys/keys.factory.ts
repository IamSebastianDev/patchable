import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { keys } from './keys.manifest.js';

const NAME = 'patchable-keys';

const source = processorSource({
  name: NAME,
  parameters: { octave: keys.inputs.octave.default },
  start: `
    this.down = new Array(13).fill(false);
    this.held = [];
    this.note = 0;
    this.pulse = 0;
  `,
  block: `
    const octave = Math.round(parameters.octave[0]);

    for (let i = 0; i < 128; i += 1) {
      for (let key = 0; key < 13; key += 1) {
        const on = (inputs[key][0]?.[i] ?? 0) > 0.5;
        if (on === this.down[key]) continue;

        this.down[key] = on;
        this.held = this.held.filter((other) => other !== key);
        if (on) {
          this.held.push(key);
          this.pulse = Math.round(sampleRate * 0.005);
        }
      }

      const key = this.held.at(-1);
      if (key !== undefined) this.note = key / 12;
      outputs[0][0][i] = this.note + octave;
      outputs[1][0][i] = key === undefined ? 0 : 1;
      outputs[2][0][i] = this.pulse > 0 ? 1 : 0;
      this.pulse -= 1;
    }
  `,
});

export const createKeys = processorNode({ name: NAME, source, manifest: keys });
