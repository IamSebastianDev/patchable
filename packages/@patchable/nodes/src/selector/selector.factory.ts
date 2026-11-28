import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { selector } from './selector.manifest.js';

const NAME = 'patchable-selector';

const source = processorSource({
  name: NAME,
  parameters: { choice: 0 },
  start: 'this.moved = 0; this.high = false;',
  block: `
    const [step, ...signals] = [inputs[8][0], ...inputs.slice(0, 8).map(([channel]) => channel)];
    // A step goes round as far as the last one that is wired.
    const count = signals.reduce((last, signal, at) => (signal ? at + 1 : last), 1);
    const [[out]] = outputs;

    for (let i = 0; i < out.length; i += 1) {
      const high = step !== undefined && step[i] > 0.5;
      if (high && !this.high) this.moved += 1;
      this.high = high;
      const chosen = parameters.choice[0] + this.moved;
      out[i] = signals[this.moved ? chosen % count : chosen]?.[i] ?? 0;
    }
`,
});

export const createSelector = processorNode({ name: NAME, source, manifest: selector });
