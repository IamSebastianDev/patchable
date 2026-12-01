import { basslinePatch } from './bassline.patch';

/** Leave pitch and articulation to be patched by the reader, with a quiet drone first. */
export const sequencingPatch = {
  ...basslinePatch,
  modules: basslinePatch.modules.map((module) =>
    module.id === 'amp' ? Object.assign({}, module, { values: { cv_1: 0.2 } }) : module,
  ),
  // The audio path alone, in the colours it has in the finished instrument.
  cables: basslinePatch.cables.filter(({ color }) => color === 'teal'),
};
