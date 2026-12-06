import {
  chimes,
  dewdrops,
  grundtonOut,
  grundtonPower,
  halos,
  mixrX2,
  pebbles,
  sliph,
  swell,
  tnyQnt,
  weaves,
} from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import { cable } from './cable.js';
import { mounted } from './mounted.js';
import { withBlanks } from './with-blanks.js';

const size = { hp: 96, rows: 2 };

/** Minor pentatonic, by its number on TNY QNT. */
const PENTATONIC = 4;

const wired = {
  power1: ['chance', 'quantizer', 'bells', 'pad', 'tide'],
  power2: ['filter', 'mixer', 'grains', 'space', 'out'],
};

/** What chance does, the bells, the pad, the tides, and the stereo path out. */
const chance = (from: string, to: string) => cable(from, to, 'mustard');
const bells = (from: string, to: string) => cable(from, to, 'moss');
const pad = (from: string, to: string) => cable(from, to, 'teal');
const tide = (from: string, to: string) => cable(from, to, 'plum');
const stereo = (from: string, to: string) => cable(from, to, 'cobalt');

/**
 * Rain on a window, from Nada Instruments: nothing here is played, and none of
 * it is played twice.
 *
 * On top, Pebbles throws random rhythms and voltages. One rhythm strikes Chimes,
 * a resonator; a voltage, snapped to a scale, picks its note, and two others
 * move where it is struck and how bright it rings. Beside it a Weaves drone
 * holds a long tone, and Swell, a very slow sine in four phases, moves the rest.
 *
 * Below, the drone is filtered by Sliph, the two are set apart in the stereo
 * field, and Dewdrops cuts them into grains and spreads them. Halos holds the
 * whole in a long, shimmering room.
 *
 * Turn Déjà vu on Pebbles to catch a pattern and let it go again.
 */
export const monsoon: RackPatch = {
  screws: 'knurled',
  size,
  cableColor: 'signal',
  wired,
  modules: withBlanks({
    size,
    modules: [
      mounted({ id: 'power1', spec: grundtonPower, x: 0 }),
      mounted({
        id: 'chance',
        spec: pebbles,
        x: 6,
        values: { rate: 84, deja_vu: 0.35, spread: 0.45 },
      }),
      mounted({ id: 'quantizer', spec: tnyQnt, x: 24, values: { scale: PENTATONIC } }),
      mounted({
        id: 'bells',
        spec: chimes,
        x: 26,
        values: {
          tune: 12,
          structure: 0.3,
          brightness: 0.55,
          damping: 0.5,
          position: 0.3,
          position_amount: 0.5,
          brightness_amount: 0.4,
        },
      }),
      mounted({
        id: 'pad',
        spec: weaves,
        x: 40,
        values: {
          drone: 1,
          tune: -12,
          harmonics: 0.4,
          timbre: 0.5,
          morph: 0.55,
          timbre_amount: 0.4,
          morph_amount: 0.3,
        },
      }),
      mounted({ id: 'tide', spec: swell, x: 52, values: { rate: 0.08 } }),

      mounted({ id: 'power2', spec: grundtonPower, row: 1, x: 0 }),
      mounted({
        id: 'filter',
        spec: sliph,
        row: 1,
        x: 6,
        // Only the first filter is heard, rising and falling with the tide.
        values: { frequency1: 900, resonance1: 0.3, frequency_amount1: 0.4, routing: 0 },
      }),
      mounted({
        id: 'mixer',
        spec: mixrX2,
        row: 1,
        x: 24,
        values: { level1: 0.6, level2: 0.6, level3: 0.5, pan1: -0.5, pan2: 0.5, main: 0.6 },
      }),
      mounted({
        id: 'grains',
        spec: dewdrops,
        row: 1,
        x: 32,
        values: { mix: 0.45, feedback: 0.1, time_amount: 0.3 },
      }),
      mounted({
        id: 'space',
        spec: halos,
        row: 1,
        x: 46,
        values: { decay: 14, mix: 0.45, shimmer: 0.2 },
      }),
      mounted({ id: 'out', spec: grundtonOut, row: 1, x: 64, values: { volume: 0.45 } }),
    ],
  }),
  cables: [
    chance('chance.t1', 'bells.strum'),
    chance('chance.x1', 'quantizer.in'),
    chance('chance.x2', 'bells.position_cv'),
    chance('chance.x3', 'bells.brightness_cv'),

    bells('quantizer.out', 'bells.voct'),
    bells('bells.odd', 'mixer.in1'),
    bells('bells.even', 'mixer.in2'),

    pad('pad.out', 'filter.in1'),
    pad('filter.main', 'mixer.in3'),

    tide('tide.out1', 'filter.frequency_cv1'),
    tide('tide.out2', 'pad.timbre_cv'),
    tide('tide.out3', 'pad.morph_cv'),
    tide('tide.out4', 'grains.time_cv'),

    stereo('mixer.left', 'grains.in_l'),
    stereo('mixer.right', 'grains.in_r'),
    stereo('grains.out_l', 'space.in_l'),
    stereo('grains.out_r', 'space.in_r'),
    stereo('space.out_l', 'out.in_l'),
    stereo('space.out_r', 'out.in_r'),
  ],
};
