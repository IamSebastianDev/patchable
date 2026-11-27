import { oscillator, output, supplies } from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';

const vco = { spec: oscillator, source: `builtin:${oscillator.name}` };

/**
 * One cable into the left input: the output plays that oscillator on both sides.
 * The second oscillator is left unpatched, ready to be plugged in for stereo.
 */
export const starter: RackPatch = {
  modules: [
    {
      id: 'psu',
      spec: supplies[0],
      source: `builtin:${supplies[0].name}`,
      at: { row: 0, x: 0 },
    },
    { id: 'vco', ...vco, at: { row: 0, x: 8 } },
    { id: 'vco2', ...vco, at: { row: 0, x: 14 } },
    { id: 'out', spec: output, source: `builtin:${output.name}`, at: { row: 0, x: 20 } },
  ],
  cables: [{ from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'l' } }],
};
