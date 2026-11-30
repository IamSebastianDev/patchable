import { SCALE_INTERVALS } from '../scale/scale-intervals.js';
import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { quantiser } from './quantiser.manifest.js';

const NAME = 'patchable-quantiser';

const source = processorSource({
  name: NAME,
  parameters: { scale: 0, bias: 0 },
  block: `
    const [[signal]] = inputs;
    const [[out]] = outputs;
    const scale = ${JSON.stringify(SCALE_INTERVALS)}[parameters.scale[0]];
    const along = Math.round(parameters.bias[0] * (scale.length - 1));

    for (let i = 0; i < out.length; i += 1) {
      // Looked up, never counted down to: what is no number, or is too large to
      // count down from, must not hold up the audio thread. No number reads as 0.
      const pitch = (signal?.[i] ?? 0) * 12;
      const note = Number.isFinite(pitch) ? Math.round(pitch) : 0;
      const within = ((note % 12) + 12) % 12;
      // Every scale has its root, so there is always a step at or below.
      const step = scale.findLastIndex((degree) => degree <= within) + along;
      const octaves = Math.floor(step / scale.length);
      out[i] = (note - within + scale[step % scale.length] + 12 * octaves) / 12;
    }
`,
});

export const createQuantiser = processorNode({ name: NAME, source, manifest: quantiser });
