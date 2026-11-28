import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { sampleHold } from './sample-hold.manifest.js';

const NAME = 'patchable-sample-hold';

const source = processorSource({
  name: NAME,
  start: 'this.held = 0; this.high = false;',
  block: `
    const [[signal], [trigger]] = inputs;
    const [[out]] = outputs;

    for (let i = 0; i < out.length; i += 1) {
      const high = trigger !== undefined && trigger[i] > 0.5;
      if (high && !this.high) this.held = signal?.[i] ?? 0;
      this.high = high;
      out[i] = this.held;
    }
`,
});

export const createSampleHold = processorNode({ name: NAME, source, manifest: sampleHold });
