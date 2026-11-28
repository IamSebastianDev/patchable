import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { random } from './random.manifest.js';

const NAME = 'patchable-random';

const source = processorSource({
  name: NAME,
  start: `
    this.values = [0, 0, 0, 0];
    this.mix = (x) => {
      x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
      x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
      return (x ^ (x >>> 16)) >>> 0;
    };
  `,
  block: `
    const [[position], [seed]] = inputs;
    for (let i = 0; i < outputs[0][0].length; i += 1) {
      const at = Math.round(position?.[i] ?? 0);
      // Worked out only on another step, with the seed as it then is: a seed being
      // turned would otherwise change them in the middle of a note.
      if (at !== this.at) {
        const key = Math.round((seed?.[i] ?? 0) * 1000);
        this.at = at;
        this.values = [0, 1, 2, 3].map(
          (which) => this.mix((this.mix(key + 0x9e3779b9) + at * 4 + which) | 0) / 4294967296,
        );
      }
      for (let which = 0; which < 4; which += 1) outputs[which][0][i] = this.values[which];
    }
  `,
});

export const createRandom = processorNode({ name: NAME, source, manifest: random });
