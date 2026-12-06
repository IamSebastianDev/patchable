import {
  baaah,
  enso,
  grundtonAmp,
  grundtonClock,
  grundtonDelay,
  grundtonDrum,
  grundtonLfo,
  grundtonMixer,
  grundtonOscillator,
  grundtonOut,
  grundtonPower,
  grundtonReverb,
  grundtonSequencer,
  split,
  tsuki,
} from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import { cable } from './cable.js';
import { mounted } from './mounted.js';
import { withBlanks } from './with-blanks.js';

const size = { hp: 96, rows: 2 };

const TEMPO = 76;
/** A dotted eighth, which the echo repeats at. */
const ECHO = (60 / TEMPO) * 0.75;

/** Which of Grundton Drum's sounds is which. */
const TOM = 5;
const RIM = 6;

/** What Split's seven steps hold, in semitones above its tonic, and which of them sound. */
const notes = [0, 7, 3, 10, 12, 7, 15];
const sounding = [1, 1, 0, 1, 1, 0, 1];
const melody = Object.fromEntries(
  notes.flatMap((note, index) => [
    [`note${index + 1}`, note],
    [`play${index + 1}`, sounding[index]!],
  ]),
);

/** The rim's eight steps: which of them knock, all on one note. */
const knocking = [1, 0, 1, 1, 0, 1, 0, 1];
const knocks = Object.fromEntries(
  knocking.flatMap((knock, index) => [
    [`step${index + 1}`, 0],
    [`on${index + 1}`, knock],
  ]),
);

const wired = {
  power1: ['clock', 'tune', 'lead', 'pluck', 'echo', 'room', 'mixer', 'out'],
  power2: ['taps', 'rim', 'tom', 'low', 'breath', 'level', 'sway'],
};

/** The timing, the tune, the drone and the knocks, and what sways. */
const time = (from: string, to: string) => cable(from, to, 'mustard');
const lead = (from: string, to: string) => cable(from, to, 'moss');
const drone = (from: string, to: string) => cable(from, to, 'teal');
const knock = (from: string, to: string) => cable(from, to, 'chalk');
const sway = (from: string, to: string) => cable(from, to, 'plum');
const mix = (from: string, to: string) => cable(from, to, 'rose');

/**
 * A small wooden ensemble that plays itself.
 *
 * On top, a clock in eighths steps through seven notes, so that the tune does
 * not fall in with the bar but comes round a little later each time. Each note
 * plucks a triangle through the low pass gate and into an echo. Below, a sequencer
 * knocks a rim on its own eight steps, a tom answers every other beat, and a
 * low note is breathed in and out by an envelope on the same notes, with a slow
 * wave to sway its pitch. Everything meets in the mixer and a room.
 *
 * Turn Decay on the low pass gate to make the lead ring longer or knock shorter,
 * and Feedback on the echo to let the tune pile up.
 */
export const wood: RackPatch = {
  screws: 'knurled',
  size,
  cableColor: 'signal',
  wired,
  modules: withBlanks({
    size,
    modules: [
      mounted({ id: 'power1', spec: grundtonPower, x: 0 }),
      mounted({ id: 'clock', spec: grundtonClock, x: 6, values: { tempo: TEMPO } }),
      mounted({ id: 'tune', spec: split, x: 10, values: melody }),
      mounted({ id: 'lead', spec: baaah, x: 26, values: { oct: 1 } }),
      mounted({
        id: 'pluck',
        spec: enso,
        x: 34,
        values: { open: 0.05, decay: 0.7, amount: 0.7 },
      }),
      mounted({
        id: 'echo',
        spec: grundtonDelay,
        x: 42,
        values: { time: ECHO, feedback: 0.35, mix: 0.3 },
      }),
      mounted({ id: 'room', spec: grundtonReverb, x: 48, values: { decay: 2.5, mix: 0.3 } }),
      mounted({
        id: 'mixer',
        spec: grundtonMixer,
        x: 54,
        values: { level1: 0.8, level2: 0.55, level3: 0.35, level4: 0.45, main: 0.8 },
      }),
      mounted({ id: 'out', spec: grundtonOut, x: 62, values: { volume: 0.35 } }),

      mounted({ id: 'power2', spec: grundtonPower, row: 1, x: 0 }),
      mounted({ id: 'taps', spec: grundtonSequencer, row: 1, x: 6, values: knocks }),
      mounted({
        id: 'rim',
        spec: grundtonDrum,
        row: 1,
        x: 18,
        values: { sound: RIM, decay: 0.6 },
      }),
      mounted({
        id: 'tom',
        spec: grundtonDrum,
        row: 1,
        x: 26,
        values: { sound: TOM, tune: -7, decay: 1.2 },
      }),
      mounted({
        id: 'low',
        spec: grundtonOscillator,
        row: 1,
        x: 34,
        values: { freq: 65.41, fm: 8 },
      }),
      mounted({
        id: 'breath',
        spec: tsuki,
        row: 1,
        x: 44,
        values: { attack: 0.4, decay: 0.8, sustain: 0.4, release: 1.5, curve: 0.6 },
      }),
      mounted({ id: 'level', spec: grundtonAmp, row: 1, x: 52, values: { cv_1: 0.1 } }),
      mounted({ id: 'sway', spec: grundtonLfo, row: 1, x: 58, values: { rate: 0.2 } }),
    ],
  }),
  cables: [
    time('clock.half', 'tune.clock'),
    time('clock.half', 'taps.clock'),

    lead('tune.pitch', 'lead.voct_1_in'),
    lead('tune.gate', 'pluck.strike'),
    lead('lead.tri_out', 'pluck.in'),
    lead('pluck.out', 'echo.in'),
    lead('echo.out', 'mixer.in1'),

    drone('tune.gate', 'breath.gate'),
    drone('low.tri', 'level.in_1'),
    drone('breath.out', 'level.cv_in_1'),
    drone('level.out_1', 'mixer.in2'),
    sway('sway.slow', 'low.fm_in'),

    knock('taps.gate', 'rim.gate_in'),
    knock('clock.eighth', 'tom.gate_in'),
    knock('rim.out', 'mixer.in3'),
    knock('tom.out', 'mixer.in4'),

    mix('mixer.out', 'room.in'),
    mix('room.out', 'out.in_l'),
    mix('room.out_r', 'out.in_r'),
  ],
};
