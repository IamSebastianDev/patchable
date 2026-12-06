import {
  grundtonFilter,
  grundtonOut,
  grundtonLfo,
  grundtonNoise,
  grundtonPower,
  grundtonOscillator,
  grundtonAmp,
} from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import { cable } from './cable.js';
import { mounted } from './mounted.js';
import { withBlanks } from './with-blanks.js';

const size = { hp: 96, rows: 1 };

/**
 * The intro patch, a small one that plays itself: a sawtooth through the filter
 * and the VCA. One slow sine lets the pitch wander and noise stirs the filter;
 * another opens and closes the VCA. The modules sit in the order the sound
 * travels, and blank panels close the rest of the row.
 */
export const starter: RackPatch = {
  screws: 'knurled',
  size,
  cableColor: 'signal',
  modules: withBlanks({
    size,
    modules: [
      mounted({ id: 'psu', spec: grundtonPower, x: 0 }),
      mounted({
        id: 'vco',
        spec: grundtonOscillator,
        x: 6,
        values: { freq: 110, tune: 0, fm: 700 },
      }),
      mounted({
        id: 'filter',
        spec: grundtonFilter,
        x: 16,
        values: { cutoff: 94.23, res: 0.44, amount: 2432.68 },
      }),
      mounted({ id: 'drift', spec: grundtonLfo, x: 24, values: { rate: 0.3 } }),
      mounted({ id: 'hiss', spec: grundtonNoise, x: 28 }),
      mounted({ id: 'clock', spec: grundtonLfo, x: 32, values: { rate: 1.04 } }),
      mounted({ id: 'vca', spec: grundtonAmp, x: 36, values: { cv_1: 0.49 } }),
      mounted({ id: 'out', spec: grundtonOut, x: 42, values: { volume: 0.2 } }),
    ],
  }),
  cables: [
    cable('vco.saw', 'filter.in'),
    cable('drift.slow', 'vco.fm_in'),
    cable('filter.out', 'vca.in_1'),
    cable('vca.out_1', 'out.in_l'),
    cable('clock.slow', 'vca.cv_in_1'),
    cable('hiss.white', 'filter.cv'),
  ],
};
