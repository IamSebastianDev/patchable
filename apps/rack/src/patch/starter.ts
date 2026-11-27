import { mkFltr, mkLoud, mkPwr, mkSnd } from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import type { ModuleSpec } from '@patchable/spec';

type Mounted = {
  readonly id: string;
  readonly spec: ModuleSpec;
  /** How far along the first row, in HP. */
  readonly x: number;
};

const mounted = ({ id, spec, x }: Mounted) => ({
  id,
  spec,
  source: `builtin:${spec.name}`,
  at: { row: 0, x },
});

/** A sawtooth through the filter into the output, ready to be switched on. */
export const starter: RackPatch = {
  modules: [
    mounted({ id: 'psu', spec: mkPwr, x: 0 }),
    mounted({ id: 'vco', spec: mkSnd, x: 6 }),
    mounted({ id: 'filter', spec: mkFltr, x: 16 }),
    mounted({ id: 'out', spec: mkLoud, x: 24 }),
  ],
  cables: [
    { from: { module: 'vco', jack: 'outsaw' }, to: { module: 'filter', jack: 'in1' } },
    { from: { module: 'filter', jack: 'out1' }, to: { module: 'out', jack: 'l' } },
  ],
};
