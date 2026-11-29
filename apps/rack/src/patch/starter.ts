import {
  blank2hp,
  mkFltr,
  grundtonOut,
  mkNoise,
  mkPwr,
  grundtonOscillator,
  grundtonAmp,
} from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import { cable } from './cable.js';
import { mounted } from './mounted.js';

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
    mounted({ id: 'vco', spec: grundtonOscillator, x: 6, values: { freq: 110, tune: 0, fm: 700 } }),
    mounted({
      id: 'filter',
      spec: mkFltr,
      x: 16,
      values: { frequency: 94.23, knob2: 6.57, knob1: 2432.68 },
    }),
    mounted({ id: 'drift', spec: mkNoise, x: 24, values: { knoblfofreq: 0.3 } }),
    mounted({ id: 'clock', spec: mkNoise, x: 30, values: { knoblfofreq: 1.04 } }),
    mounted({ id: 'blank', spec: blank2hp, x: 36 }),
    mounted({ id: 'vca', spec: grundtonAmp, x: 38, values: { cv_1: 0.49 } }),
    mounted({ id: 'out', spec: grundtonOut, x: 44, values: { volume: 0.2 } }),
  ],
  cables: [
    cable('vco.saw', 'filter.in1'),
    cable('drift.outlfo', 'vco.fm_in'),
    cable('filter.out1', 'vca.in_1'),
    cable('vca.out_1', 'out.in_l'),
    cable('clock.outlfo', 'vca.cv_in_1'),
    cable('drift.outnoise', 'filter.in2'),
  ],
};
