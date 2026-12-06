import {
  grundtonOut,
  grundtonPower,
  kodama,
  matsu,
  nami,
  split,
  take,
  tnySum,
  tsuki,
  tsuru,
  enso,
} from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import { cable } from './cable.js';
import { mounted } from './mounted.js';

/** Sixteenths at this many beats a minute. */
const TEMPO = 84;
/** A dotted eighth, which the echo repeats at. */
const ECHO = (60 / TEMPO) * 0.75;

/** What Split's seven steps hold, in semitones above its tonic, and which of them sound. */
const notes = [0, 7, 3, 10, 12, 7, 15];
const sounding = [1, 1, 0, 1, 1, 0, 1];
const melody = Object.fromEntries(
  notes.flatMap((note, index) => [
    [`note${index + 1}`, note],
    [`play${index + 1}`, sounding[index]!],
  ]),
);

/** The tempo, the tune, the sound of the lead, the drone beneath it and what moves them. */
const time = (from: string, to: string) => cable(from, to, 'mustard');
const tune = (from: string, to: string) => cable(from, to, 'moss');
const lead = (from: string, to: string) => cable(from, to, 'signal');
const drone = (from: string, to: string) => cable(from, to, 'teal');
const motion = (from: string, to: string) => cable(from, to, 'plum');

/**
 * The Kirie line, played as it is meant to be: a small wooden ensemble.
 *
 * On top, a clock in sixteenths with a little swing steps through seven notes,
 * which is why the tune does not fall in with the beat but comes round a little
 * later each time. Each note plucks a triangle through the low pass gate, and an
 * echo that darkens as it fades repeats it. Below, a second oscillator holds one
 * low note; the same notes breathe it in and out through an envelope and an
 * amplifier. A slow wave sways the echo and the drone's pitch.
 *
 * Turn Decay on the low pass gate to make the lead ring longer or knock shorter,
 * and Repeat on the echo to let the tune pile up.
 */
export const wood: RackPatch = {
  screws: 'knurled',
  size: { hp: 64, rows: 2 },
  cableColor: 'signal',
  modules: [
    mounted({ id: 'psu', spec: grundtonPower, x: 0 }),
    mounted({ id: 'clock', spec: matsu, x: 6, values: { tempo: TEMPO, swing: 0.2 } }),
    mounted({ id: 'tune', spec: split, x: 14, values: melody }),
    mounted({ id: 'lead', spec: tsuru, x: 30, values: { pitch: 130.81, fm: 0 } }),
    mounted({
      id: 'pluck',
      spec: enso,
      x: 38,
      values: { open: 0.05, decay: 0.9, amount: 0.7 },
    }),
    mounted({
      id: 'echo',
      spec: kodama,
      x: 46,
      values: { time: ECHO, repeat: 0.45, warp: 0.3, mix: 0.35 },
    }),
    mounted({ id: 'sway', spec: nami, x: 54, values: { rate: 0.2, shape: 0 } }),

    mounted({ id: 'low', spec: tsuru, row: 1, x: 0, values: { pitch: 65.41, fm: 12 } }),
    mounted({
      id: 'breath',
      spec: tsuki,
      row: 1,
      x: 8,
      values: { attack: 0.4, decay: 0.8, sustain: 0.4, release: 1.5, curve: 0.6 },
    }),
    mounted({ id: 'level', spec: take, row: 1, x: 16, values: { level1: 0.1, amount1: 0.9 } }),
    mounted({ id: 'join', spec: tnySum, row: 1, x: 24 }),
    mounted({ id: 'out', spec: grundtonOut, row: 1, x: 28, values: { volume: 0.3 } }),
  ],
  cables: [
    time('clock.one', 'tune.clock'),

    tune('tune.pitch', 'lead.voct'),
    tune('tune.gate', 'pluck.strike'),
    tune('tune.gate', 'breath.gate'),

    lead('lead.tri', 'pluck.in'),
    lead('pluck.out', 'echo.in'),
    lead('echo.out', 'join.a'),

    drone('low.tri', 'level.in1'),
    drone('breath.out', 'level.cv1'),
    drone('level.out1', 'join.b'),
    drone('join.out', 'out.in_l'),

    motion('sway.uni', 'echo.time_cv'),
    motion('sway.bi', 'low.fm_in'),
  ],
};
