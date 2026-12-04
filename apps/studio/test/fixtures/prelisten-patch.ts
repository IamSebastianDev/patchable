import { grundtonOscillator, grundtonPower } from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';

/** A direct tone makes audition audio measurable without a musical patch's timing. */
export const prelistenPatch: RackPatch = {
  modules: [
    { id: 'osc', spec: grundtonOscillator },
    { id: 'psu', spec: grundtonPower },
    {
      id: 'out',
      spec: {
        id: 'Test:Speakers',
        name: 'Speakers',
        creator: 'Test',
        controls: [{ kind: 'jack', id: 'in', dir: 'in' }],
        nodes: [{ id: 'speakers', type: 'destination' }],
        wires: [['in', 'speakers.in']],
      },
    },
  ],
  cables: [{ from: { module: 'osc', jack: 'sine' }, to: { module: 'out', jack: 'in' } }],
};
