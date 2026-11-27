import { oscillator, output } from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';

/**
 * One cable into the left input: the output plays that oscillator on both sides.
 * The second oscillator is left unpatched, ready to be plugged in for stereo.
 */
export const starter: RackPatch = {
  modules: [
    { id: 'vco', spec: oscillator },
    { id: 'vco2', spec: oscillator },
    { id: 'out', spec: output },
  ],
  cables: [{ from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'l' } }],
};
