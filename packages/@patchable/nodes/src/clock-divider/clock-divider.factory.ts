import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { clockDivider } from './clock-divider.manifest.js';

const NAME = 'patchable-clock-divider';

const source = processorSource({
  name: NAME,
  start: 'this.count = -1; this.high = false; this.reset = false;',
  block: `
    const [[clock], [reset]] = inputs;
    const divisions = [2, 3, 4, 8];

    for (let i = 0; i < outputs[0][0].length; i += 1) {
      const resetting = reset !== undefined && reset[i] > 0.5;
      if (resetting && !this.reset) this.count = -1;
      this.reset = resetting;

      const high = clock !== undefined && clock[i] > 0.5;
      if (high && !this.high) this.count += 1;
      this.high = high;

      for (let out = 0; out < divisions.length; out += 1) {
        outputs[out][0][i] = high && this.count % divisions[out] === 0 ? 1 : 0;
      }
    }
`,
});

export const createClockDivider = processorNode({ name: NAME, source, manifest: clockDivider });
