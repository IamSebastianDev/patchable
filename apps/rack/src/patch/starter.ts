import { oscillator, output } from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';

/** One cable into the left input: the output plays the oscillator on both sides. */
export const starter: RackPatch = {
  modules: [
    { id: 'vco', spec: oscillator },
    { id: 'out', spec: output },
  ],
  cables: [{ from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'l' } }],
};
