import { SCALE_INTERVALS } from '../scale/scale-intervals.js';
import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { quantiser } from './quantiser.manifest.js';

const NAME = 'patchable-quantiser';

const source = processorSource({
  name: NAME,
  parameters: { scale: 0 },
  block: `
    const [[signal]] = inputs;
    const [[out]] = outputs;
    const scale = ${JSON.stringify(SCALE_INTERVALS)}[parameters.scale[0]];

    for (let i = 0; i < out.length; i += 1) {
      let note = Math.round((signal?.[i] ?? 0) * 12);
      while (!scale.includes(((note % 12) + 12) % 12)) note -= 1;
      out[i] = note / 12;
    }
`,
});

export const createQuantiser = processorNode({ name: NAME, source, manifest: quantiser });
