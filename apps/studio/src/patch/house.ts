import {
  baaah,
  baaam,
  baaamSnr,
  baaamTss,
  baaath,
  cinisAcris,
  grundtonOut,
  grundtonPower,
  march,
  matsu,
  mixrX2,
  split,
  wakes,
} from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import { cable } from './cable.js';
import { mounted } from './mounted.js';

const TEMPO = 122;

/** One supply for the sequencers, one for the voices. */
const wired = {
  power1: ['clock', 'kickSteps', 'snareSteps', 'hatSteps', 'bassSteps'],
  power2: ['kick', 'snare', 'hats', 'sub', 'pump', 'filter', 'grit', 'mixer', 'out'],
};

/** What one drum voice plays on March: the steps that sound, and how hard each is struck. */
const drum = (hits: Readonly<Record<number, number>>) =>
  Object.fromEntries(
    Array.from({ length: 16 }, (_, index) => index + 1).flatMap((step) => [
      [`hit${step}`, hits[step] === undefined ? 0 : 1],
      [`level${step}`, hits[step] ?? 0.8],
    ]),
  );

/** The kick on every beat, the snare on two and four, and the hat between the beats. */
const kick = drum({ 1: 1, 5: 1, 9: 1, 13: 1, 16: 0.45 });
const snare = drum({ 5: 0.9, 13: 0.9, 8: 0.3, 16: 0.35 });
const hat = drum({
  ...Object.fromEntries(Array.from({ length: 16 }, (_, index) => [index + 1, 0.4])),
  3: 1,
  7: 1,
  11: 1,
  15: 1,
});

/** The bass on Split, in semitones above the low C, and which of its seven steps sound. */
const notes = [0, 0, 12, 0, 7, 10, 3];
const sounding = [1, 0, 1, 1, 0, 1, 1];
const line = Object.fromEntries(
  notes.flatMap((note, index) => [
    [`note${index + 1}`, note],
    [`play${index + 1}`, sounding[index]!],
  ]),
);

/** The timing, the three drums, the bass and what lifts it. */
const time = (from: string, to: string) => cable(from, to, 'mustard');
const drums = (from: string, to: string) => cable(from, to, 'signal');
const bass = (from: string, to: string) => cable(from, to, 'teal');
const shape = (from: string, to: string) => cable(from, to, 'plum');
const mix = (from: string, to: string) => cable(from, to, 'rose');

/**
 * A house beat, from the Sheepy Tunes drums.
 *
 * On top, one clock in sixteenths, with swing, runs three drum sequencers and a
 * bass line. Each drum sequencer passes on how hard a step is struck, which the
 * drum hears as its velocity. Seven bass notes against sixteen steps mean the
 * bass comes round to the same place only every seven bars, while the drums stay
 * put. Below, the drums, and the bass through a low pass filter that its envelope
 * opens on each note and a stage of clipping, all into the mixer.
 *
 * Turn Frequency and Resonance on the filter while it plays, and Swing on the
 * clock to loosen or tighten the groove.
 */
export const house: RackPatch = {
  screws: 'knurled',
  size: { hp: 84, rows: 2 },
  cableColor: 'signal',
  wired,
  modules: [
    mounted({ id: 'clock', spec: matsu, x: 0, values: { tempo: TEMPO, swing: 0.3 } }),
    mounted({ id: 'kickSteps', spec: march, x: 8, values: kick }),
    mounted({ id: 'snareSteps', spec: march, x: 24, values: snare }),
    mounted({ id: 'hatSteps', spec: march, x: 40, values: hat }),
    mounted({ id: 'bassSteps', spec: split, x: 56, values: line }),
    mounted({ id: 'power1', spec: grundtonPower, x: 72 }),

    mounted({ id: 'power2', spec: grundtonPower, row: 1, x: 70 }),
    mounted({ id: 'kick', spec: baaam, row: 1, x: 0, values: { tune: 48, decay: 0.45 } }),
    mounted({ id: 'snare', spec: baaamSnr, row: 1, x: 8, values: { snap: 0.6 } }),
    mounted({ id: 'hats', spec: baaamTss, row: 1, x: 16 }),
    mounted({ id: 'sub', spec: baaah, row: 1, x: 24, values: { oct: 0 } }),
    mounted({
      id: 'pump',
      spec: baaath,
      row: 1,
      x: 32,
      values: { attack: 0.003, decay: 0.25, sustain: 0.3, release: 0.12 },
    }),
    mounted({
      id: 'filter',
      spec: wakes,
      row: 1,
      x: 40,
      values: { freq: 260, res: 0.45, fm: 0 },
    }),
    mounted({ id: 'grit', spec: cinisAcris, row: 1, x: 48, values: { gain_stage_1: 3 } }),
    mounted({
      id: 'mixer',
      spec: mixrX2,
      row: 1,
      x: 54,
      values: { level1: 0.8, level2: 0.6, level3: 0.35, level4: 0.6, pan3: 0.3, main: 0.7 },
    }),
    mounted({ id: 'out', spec: grundtonOut, row: 1, x: 62, values: { volume: 0.35 } }),
  ],
  cables: [
    time('clock.one', 'kickSteps.clock'),
    time('clock.one', 'snareSteps.clock'),
    time('clock.one', 'hatSteps.clock'),
    time('clock.one', 'bassSteps.clock'),

    drums('kickSteps.gate', 'kick.trig_in'),
    drums('kickSteps.velocity', 'kick.gain_in'),
    drums('snareSteps.gate', 'snare.trig_in'),
    drums('snareSteps.velocity', 'snare.gain_in'),
    drums('hatSteps.gate', 'hats.trig_in'),
    drums('hatSteps.velocity', 'hats.gain_in'),

    bass('bassSteps.pitch', 'sub.voct_1_in'),
    bass('bassSteps.gate', 'pump.gate'),
    bass('sub.saw_out', 'filter.in'),
    bass('filter.vca', 'grit.in'),
    shape('pump.out', 'filter.freq_cv'),
    shape('pump.out', 'filter.gain_cv'),

    mix('kick.kick_out', 'mixer.in1'),
    mix('snare.snare_out', 'mixer.in2'),
    mix('hats.hats_out', 'mixer.in3'),
    mix('grit.out_stage_1', 'mixer.in4'),
    mix('mixer.left', 'out.in_l'),
    mix('mixer.right', 'out.in_r'),
  ],
};
