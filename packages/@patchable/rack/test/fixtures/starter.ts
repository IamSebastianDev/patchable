import { oscillator, output } from '@patchable/modules';
import type { RackPatch } from '../../src/patch/rack-patch.js';

export const starter: RackPatch = {
  supply: { size: 'small', at: { row: 1, x: 0 } },
  modules: [
    { id: 'vco', spec: oscillator },
    { id: 'out', spec: output },
  ],
  cables: [{ from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'l' } }],
};
