import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { chance } from './chance.manifest.js';

const NAME = 'patchable-chance';
const { length, repeat } = chance.inputs;

const source = processorSource({
  name: NAME,
  parameters: { length: length.default, repeat: repeat.default },
  start: `
    this.loop = Array.from({ length: 16 }, () => [0, 0, 0, 0].map(() => Math.random()));
    this.at = -1;
    this.values = [0, 0, 0, 0];
    this.high = false;
    this.back = false;
  `,
  block: `
    const [[clock], [reset]] = inputs;
    const long = Math.max(1, Math.round(parameters.length[0]));
    const keep = parameters.repeat[0];

    for (let i = 0; i < outputs[0][0].length; i += 1) {
      const again = reset !== undefined && reset[i] > 0.5;
      if (again && !this.back) this.at = -1;
      this.back = again;

      const up = clock !== undefined && clock[i] > 0.5;
      if (up && !this.high) {
        this.at = (this.at + 1) % long;
        const step = this.loop[this.at];
        // One throw for the step, so that what goes together stays together.
        if (Math.random() >= keep) step.forEach((_, which) => (step[which] = Math.random()));
        this.values = [...step];
      }
      this.high = up;

      for (let which = 0; which < 4; which += 1) outputs[which][0][i] = this.values[which];
    }
  `,
});

export const createChance = processorNode({ name: NAME, source, manifest: chance });
