import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { logic } from './logic.manifest.js';

const NAME = 'patchable-logic';

const source = processorSource({
  name: NAME,
  parameters: { mode: 1 },
  // The truth table of each mode, in the order of its options, read at a + 2b.
  start: 'this.tables = [[0, 0, 0, 1], [0, 1, 1, 1], [0, 1, 1, 0]];',
  block: `
    const [[a], [b]] = inputs;
    const [[out], [not]] = outputs;
    const table = this.tables[parameters.mode[0]];

    for (let i = 0; i < out.length; i += 1) {
      const on = table[Number(a?.[i] > 0.5) + 2 * Number(b?.[i] > 0.5)];
      out[i] = on;
      not[i] = 1 - on;
    }
`,
});

export const createLogic = processorNode({ name: NAME, source, manifest: logic });
