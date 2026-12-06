import {
  baaah,
  baaam,
  baaamSnr,
  baaamTss,
  baaath,
  cinisAcris,
  grundtonOut,
  grundtonPower,
  grundtonScope,
  iterRetis,
  matsu,
  mixrX2,
  wakes,
} from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import { cable } from './cable.js';
import { mounted } from './mounted.js';
import { withBlanks } from './with-blanks.js';

const size = { hp: 96, rows: 2 };

const TEMPO = 122;

/**
 * What one channel of Iter Retis holds, as the module keeps it: a note for each
 * of its sixteen steps, in semitones, and which steps sound, a bit for each.
 */
const channel = (steps: readonly number[], notes: readonly number[] = []) =>
  JSON.stringify({
    notes: Array.from({ length: 16 }, (_, index) => notes[index] ?? 0),
    enabled: steps.reduce((bits, step) => bits | (1 << (step - 1)), 0),
  });

/** A kick on every beat, a snare on two and four, hats between the beats, and a bass. */
const patterns = {
  'voice1.keep': channel([1, 5, 9, 13]),
  'voice2.keep': channel([5, 13]),
  'voice3.keep': channel([3, 7, 11, 15]),
  // The bass answers the hats, in semitones above the low C.
  'voice4.keep': channel([3, 6, 7, 11, 14, 15], [0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 7, 10]),
};

/** One supply for the sequencing and the drums, one for the bass and the mix. */
const wired = {
  power1: ['clock', 'steps', 'kick', 'snare', 'hats', 'scope'],
  power2: ['sub', 'pump', 'filter', 'grit', 'mixer', 'out'],
};

/** The timing, the drums, the bass and what lifts it. */
const time = (from: string, to: string) => cable(from, to, 'mustard');
const drums = (from: string, to: string) => cable(from, to, 'signal');
const bass = (from: string, to: string) => cable(from, to, 'teal');
const shape = (from: string, to: string) => cable(from, to, 'plum');
const mix = (from: string, to: string) => cable(from, to, 'rose');

/**
 * A house beat, from the Sheepy Tunes drums.
 *
 * On top, one clock in sixteenths, with swing, runs the four channels of Iter
 * Retis: a kick on every beat, a snare on two and four, open hats between the
 * beats, and a bass that answers them. Below, the drums, and the bass through a low
 * pass filter that its envelope opens on each note and a stage of clipping, all
 * into the mixer. The scope watches what goes out.
 *
 * Press a channel's pads on Iter Retis to change a pattern while it plays, and
 * turn Frequency and Resonance on the filter.
 */
export const house: RackPatch = {
  screws: 'knurled',
  size,
  cableColor: 'signal',
  wired,
  modules: withBlanks({
    size,
    modules: [
      mounted({ id: 'power1', spec: grundtonPower, x: 0 }),
      mounted({ id: 'clock', spec: matsu, x: 6, values: { tempo: TEMPO, swing: 0.3 } }),
      { ...mounted({ id: 'steps', spec: iterRetis, x: 14 }), choices: patterns },
      mounted({ id: 'kick', spec: baaam, x: 24, values: { tune: 48, decay: 0.45 } }),
      mounted({ id: 'snare', spec: baaamSnr, x: 32, values: { snap: 0.6 } }),
      mounted({ id: 'hats', spec: baaamTss, x: 40 }),
      mounted({ id: 'scope', spec: grundtonScope, x: 48, values: { time: 0.02 } }),

      mounted({ id: 'power2', spec: grundtonPower, row: 1, x: 0 }),
      mounted({ id: 'sub', spec: baaah, row: 1, x: 6 }),
      mounted({
        id: 'pump',
        spec: baaath,
        row: 1,
        x: 14,
        values: { attack: 0.003, decay: 0.25, sustain: 0.3, release: 0.12 },
      }),
      mounted({
        id: 'filter',
        spec: wakes,
        row: 1,
        x: 22,
        values: { freq: 260, res: 0.45, fm: 0 },
      }),
      mounted({ id: 'grit', spec: cinisAcris, row: 1, x: 30, values: { gain_stage_1: 3 } }),
      mounted({
        id: 'mixer',
        spec: mixrX2,
        row: 1,
        x: 36,
        values: { level1: 0.8, level2: 0.6, level3: 0.35, level4: 0.6, main: 0.7 },
      }),
      mounted({ id: 'out', spec: grundtonOut, row: 1, x: 44, values: { volume: 0.35 } }),
    ],
  }),
  cables: [
    time('clock.one', 'steps.clock'),

    drums('steps.gate1', 'kick.trig_in'),
    drums('steps.gate2', 'snare.trig_in'),
    drums('steps.gate3', 'hats.trig_in'),
    // Every hat is an open one.
    drums('steps.gate3', 'hats.open_in'),

    bass('steps.cv4', 'sub.voct_1_in'),
    bass('steps.gate4', 'pump.gate'),
    bass('sub.saw_out', 'filter.in'),
    bass('filter.vca', 'grit.in'),
    shape('pump.out', 'filter.freq_cv'),
    shape('pump.out', 'filter.gain_cv'),

    mix('kick.kick_out', 'mixer.in1'),
    mix('snare.snare_out', 'mixer.in2'),
    mix('hats.hats_out', 'mixer.in3'),
    mix('grit.out_stage_1', 'mixer.in4'),
    mix('mixer.left', 'scope.a_in'),
    mix('mixer.right', 'scope.b_in'),
    mix('scope.a_thru', 'out.in_l'),
    mix('scope.b_thru', 'out.in_r'),
  ],
};
