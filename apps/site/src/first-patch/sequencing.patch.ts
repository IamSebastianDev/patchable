import { basslinePatch } from './bassline.patch';

/** Leave pitch and articulation to be patched by the reader, with a quiet drone first. */
export const sequencingPatch = {
  ...basslinePatch,
  modules: basslinePatch.modules.map((module) =>
    module.id === 'amp' ? Object.assign({}, module, { values: { cv_1: 0.2 } }) : module,
  ),
  cables: [
    {
      from: { module: 'oscillator', jack: 'saw' },
      to: { module: 'filter', jack: 'in' },
    },
    {
      from: { module: 'filter', jack: 'out' },
      to: { module: 'amp', jack: 'in_1' },
    },
    {
      from: { module: 'amp', jack: 'out_1' },
      to: { module: 'micro', jack: 'output' },
    },
  ],
};
