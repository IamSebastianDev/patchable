import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { slew } from './slew.manifest.js';

const NAME = 'patchable-slew';

const source = processorSource({
  name: NAME,
  parameters: { rise: slew.inputs.rise.default, fall: slew.inputs.fall.default },
  start: 'this.at = 0;',
  block: `
    const [[signal]] = inputs;
    const [[out]] = outputs;
    const up = 1 / (parameters.rise[0] * sampleRate);
    const down = 1 / (parameters.fall[0] * sampleRate);

    for (let i = 0; i < out.length; i += 1) {
      const target = signal?.[i] ?? 0;
      this.at = target > this.at ? Math.min(target, this.at + up) : Math.max(target, this.at - down);
      out[i] = this.at;
    }
`,
});

export const createSlew = processorNode({ name: NAME, source, manifest: slew });
