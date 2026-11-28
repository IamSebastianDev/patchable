import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { selector } from './selector.manifest.js';

const NAME = 'patchable-selector';

const source = processorSource({
  name: NAME,
  parameters: { choice: 0 },
  start: 'this.moved = 0; this.high = false;',
  block: `
    const [[a], [b], [c], [d], [step]] = inputs;
    const [[out]] = outputs;
    const signals = [a, b, c, d];

    for (let i = 0; i < out.length; i += 1) {
      const high = step !== undefined && step[i] > 0.5;
      if (high && !this.high) this.moved += 1;
      this.high = high;
      out[i] = signals[(parameters.choice[0] + this.moved) % 4]?.[i] ?? 0;
    }
`,
});

export const createSelector = processorNode({ name: NAME, source, manifest: selector });
