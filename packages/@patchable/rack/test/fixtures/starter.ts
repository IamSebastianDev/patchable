import { oscillator, output } from '@patchable/modules';
import type { RackPatch } from '../../src/patch/rack-patch.js';

export const starter: RackPatch = {
  modules: [
    { id: 'vco', spec: oscillator },
    { id: 'out', spec: output },
  ],
  cables: [{ from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'l' } }],
};
