import { blank2hp, mkFltr, mkLoud, mkNoise, mkPwr, mkSnd, mkVlt } from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import type { ModuleSpec } from '@patchable/spec';

type Mounted = {
  readonly id: string;
  readonly spec: ModuleSpec;
  /** How far along the one row, in HP. */
  readonly x: number;
  /** Where its knobs stand, where not at their defaults. */
  readonly values?: Readonly<Record<string, number>>;
};

const mounted = ({ id, spec, x, values = {} }: Mounted) => ({
  id,
  spec,
  source: `builtin:${spec.name}`,
  at: { row: 0, x },
  values,
});

const cable = (from: string, to: string) => {
  const [source = '', output = ''] = from.split('.');
  const [target = '', input = ''] = to.split('.');

  return { from: { module: source, jack: output }, to: { module: target, jack: input } };
};

/**
 * The intro patch, a small one that plays itself: a sawtooth through the filter
 * and the VCA. One slow sine lets the pitch wander and its noise stirs the
 * filter; another opens and closes the VCA.
 */
export const starter: RackPatch = {
  screws: 'knurled',
  size: { hp: 50, rows: 1 },
  cableColor: 'signal',
  modules: [
    mounted({ id: 'psu', spec: mkPwr, x: 0 }),
    mounted({ id: 'vco', spec: mkSnd, x: 6, values: { knobfreq: 110, knobtune: 0, knobcv: 700 } }),
    mounted({
      id: 'filter',
      spec: mkFltr,
      x: 16,
      values: { frequency: 94.23, knob2: 6.57, knob1: 2432.68 },
    }),
    mounted({ id: 'drift', spec: mkNoise, x: 24, values: { knoblfofreq: 0.3 } }),
    mounted({ id: 'clock', spec: mkNoise, x: 30, values: { knoblfofreq: 1.04 } }),
    mounted({ id: 'blank', spec: blank2hp, x: 36 }),
    mounted({ id: 'vca', spec: mkVlt, x: 38, values: { level: 0.49 } }),
    mounted({ id: 'out', spec: mkLoud, x: 44, values: { volume: 0.2 } }),
  ],
  cables: [
    cable('vco.outsaw', 'filter.in1'),
    cable('drift.outlfo', 'vco.incv'),
    cable('filter.out1', 'vca.in'),
    cable('vca.out', 'out.l'),
    cable('clock.outlfo', 'vca.cv'),
    cable('drift.outnoise', 'filter.in2'),
  ],
};
