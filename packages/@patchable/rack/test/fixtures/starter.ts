import { oscillator, output, supplies } from '@repository/fixtures';
import type { RackPatch } from '../../src/patch/rack-patch.js';

export const starter: RackPatch = {
  modules: [
    { id: 'vco', spec: oscillator },
    { id: 'out', spec: output },
    { id: 'psu', spec: supplies[0], at: { row: 1, x: 0 } },
  ],
  cables: [{ from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'l' } }],
};
