import { grain } from '@grainular/grains';

/** App-wide choices for the information that appears around the pointer. */
export const hoverHints = {
  tooltips: grain(true),
  overlays: grain(true),
};
