import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { crossfade } from './crossfade.manifest.js';

const NAME = 'patchable-crossfade';

const source = processorSource({
  name: NAME,
  parameters: { mix: crossfade.inputs.mix.default },
  block: `
    const [a, b, cv] = inputs.map((port) => port[0]);

    for (let i = 0; i < 128; i += 1) {
      const mix = Math.min(1, Math.max(0, parameters.mix[0] + (cv?.[i] ?? 0)));
      const first = a?.[i] ?? 0;
      outputs[0][0][i] = first + ((b?.[i] ?? 0) - first) * mix;
    }
  `,
});

export const createCrossfade = processorNode({ name: NAME, source, manifest: crossfade });
