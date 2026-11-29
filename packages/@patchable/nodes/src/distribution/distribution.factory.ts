import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { distribution } from './distribution.manifest.js';

const NAME = 'patchable-distribution';
const { spread, bias, range, lean } = distribution.inputs;

const source = processorSource({
  name: NAME,
  parameters: {
    spread: spread.default,
    bias: bias.default,
    range: range.default,
    lean: lean.default,
  },
  block: `
    const [[input]] = inputs;
    const [[out]] = outputs;
    const heed = (name) => 0.5 + (parameters[name][0] - 0.5) * parameters.lean[0];
    const wide = heed('spread');
    const toward = heed('bias');
    const [low, high] = [[0, 2], [0, 5], [-5, 5]][Math.round(parameters.range[0])];
    const within = (value) => Math.min(1, Math.max(0, value));

    for (let i = 0; i < out.length; i += 1) {
      const u = Math.min(0.9999, Math.max(0.0001, input?.[i] ?? 0));
      // A bell around the bias, by a near enough turning round of its spread.
      const z = Math.log(u / (1 - u)) * 0.5513;
      const bell = within(toward + z * Math.min(1, wide * 2) * 0.17);
      const even = Math.pow(u, Math.pow(4, 0.5 - toward));
      const ends = u < 1 - toward ? 0 : 1;

      const share = wide <= 0.5 ? bell
        : wide <= 2 / 3 ? bell + (even - bell) * (wide - 0.5) * 6
        : even + (ends - even) * (wide - 2 / 3) * 3;
      out[i] = low + share * (high - low);
    }
  `,
});

export const createDistribution = processorNode({
  name: NAME,
  source,
  manifest: distribution,
});
