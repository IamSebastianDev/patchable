import { envelope, mkFltr, mkLoud, mkNoise, mkPwr, mkSnd, vca } from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import type { ModuleSpec } from '@patchable/spec';

type Mounted = {
  readonly id: string;
  readonly spec: ModuleSpec;
  readonly row: number;
  /** How far along its row, in HP. */
  readonly x: number;
  /** Where its knobs stand, where not at their defaults. */
  readonly values?: Readonly<Record<string, number>>;
};

const mounted = ({ id, spec, row, x, values = {} }: Mounted) => ({
  id,
  spec,
  source: `builtin:${spec.name}`,
  at: { row, x },
  values,
});

const cable = (from: string, to: string) => {
  const [source = '', output = ''] = from.split('.');
  const [target = '', input = ''] = to.split('.');

  return { from: { module: source, jack: output }, to: { module: target, jack: input } };
};

/**
 * The intro patch: a bass line that plays itself. The top row is the voice, a
 * sawtooth through the filter and the VCA; the bottom row moves it. One slow
 * sine is the clock that plays the envelope, another lets the pitch wander. It
 * draws all that the supply gives, so one more module browns it out.
 */
export const starter: RackPatch = {
  modules: [
    mounted({ id: 'psu', spec: mkPwr, row: 0, x: 0 }),
    mounted({
      id: 'vco',
      spec: mkSnd,
      row: 0,
      x: 6,
      values: { knobfreq: 110, knobtune: 0, knobcv: 700 },
    }),
    mounted({
      id: 'filter',
      spec: mkFltr,
      row: 0,
      x: 16,
      values: { frequency: 300, knob2: 12, knob1: 3600 },
    }),
    mounted({ id: 'vca', spec: vca, row: 0, x: 24, values: { level: 0 } }),
    mounted({ id: 'out', spec: mkLoud, row: 0, x: 30, values: { volume: 0.2 } }),
    mounted({ id: 'drift', spec: mkNoise, row: 1, x: 6, values: { knoblfofreq: 0.3 } }),
    mounted({ id: 'clock', spec: mkNoise, row: 1, x: 12, values: { knoblfofreq: 4 } }),
    mounted({
      id: 'env',
      spec: envelope,
      row: 1,
      x: 18,
      values: { attack: 0.001, decay: 0.15, sustain: 0, release: 0.1 },
    }),
  ],
  cables: [
    cable('vco.outsaw', 'filter.in1'),
    cable('filter.out1', 'vca.in'),
    cable('vca.out', 'out.l'),
    cable('clock.outlfo', 'env.gate'),
    cable('env.out', 'vca.cv'),
    cable('env.out', 'filter.in2'),
    cable('drift.outlfo', 'vco.incv'),
  ],
};
