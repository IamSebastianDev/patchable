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
import { lay } from './lay.js';

const size = { hp: 54, rows: 1 };

/**
 * The intro patch, a small one that plays itself: a sawtooth through the filter
 * and the VCA. One slow sine lets the pitch wander and noise stirs the filter;
 * another opens and closes the VCA. The three that move the others sit by the
 * supply, and the voice follows in the order the sound travels.
 */
export const starter: RackPatch = {
  screws: 'knurled',
  size,
  cableColor: 'signal',
  modules: [
    ...lay(0, [
      mounted({ id: 'psu', spec: grundtonPower }),
      2,
      // What moves the others: the pitch, the filter and the amplifier.
      mounted({ id: 'drift', spec: grundtonLfo, values: { rate: 0.3 } }),
      mounted({ id: 'hiss', spec: grundtonNoise }),
      mounted({ id: 'clock', spec: grundtonLfo, values: { rate: 1.04 } }),
      2,
      // The voice, in the order the sound travels.
      mounted({ id: 'vco', spec: grundtonOscillator, values: { freq: 110, tune: 0, fm: 700 } }),
      mounted({
        id: 'filter',
        spec: grundtonFilter,
        values: { cutoff: 94.23, res: 0.44, amount: 2432.68 },
      }),
      mounted({ id: 'vca', spec: grundtonAmp, values: { cv_1: 0.49 } }),
      2,
      mounted({ id: 'out', spec: grundtonOut, values: { volume: 0.2 } }),
    ]),
  ],
  cables: [
    cable('vco.saw', 'filter.in'),
    cable('drift.slow', 'vco.fm_in'),
    cable('filter.out', 'vca.in_1'),
    cable('vca.out_1', 'out.in_l'),
    cable('clock.slow', 'vca.cv_in_1'),
    cable('hiss.white', 'filter.cv'),
  ],
};
