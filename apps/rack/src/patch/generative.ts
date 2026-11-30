import {
  grundtonEnvelope,
  grundtonAttenuverter,
  grundtonClock,
  grundtonDelay,
  grundtonFilter,
  grundtonLfo,
  grundtonOut,
  grundtonMixer,
  grundtonNoise,
  grundtonPower,
  tnyQnt,
  tnyRnd,
  tnySlew,
  grundtonOscillator,
  tnySwitch,
  grundtonReverb,
  grundtonAmp,
  wednesday,
} from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import { cable } from './cable.js';
import { mounted } from './mounted.js';

/** Eighths at this many beats a minute drive everything. */
const TEMPO = 108;
/** A dotted eighth, which the echo repeats at. */
const ECHO = (60 / TEMPO) * 0.75;
/** Minor pentatonic, by its number on TNY QNT and on Wednesday. */
const QUANTIZER_PENTATONIC = 3;
const WEDNESDAY_PENTATONIC = 4;

/** One supply to a row, and what it feeds. */
const wired = {
  power1: ['clock', 'random', 'att', 'quantizer', 'glide', 'lead', 'leadFilter', ''],
  power2: ['turns', 'leadEnv', 'leadAmp', 'wednesday', 'bass', 'bassFilter', 'bassEnv', 'bassAmp'],
  power3: ['drift', 'tides', 'hatEnv', 'hatAmp', 'mix', 'echo', 'room', 'out'],
};

/** The lead's cables, the bass's, the hat's, the timing and what wanders. */
const lead = (from: string, to: string) => cable(from, to, 'signal');
const bass = (from: string, to: string) => cable(from, to, 'teal');
const hat = (from: string, to: string) => cable(from, to, 'chalk');
const time = (from: string, to: string) => cable(from, to, 'mustard');
const wander = (from: string, to: string) => cable(from, to, 'plum');

/**
 * A patch that writes its own music and does not repeat itself for a long while.
 *
 * Top row, the lead: a random voltage is narrowed, snapped to a pentatonic scale
 * and glided into an oscillator. The clock takes turns between three divisions
 * and a rest, which makes the rhythm, and a new note is drawn only when one is
 * played.
 *
 * Middle row, the bass: Wednesday, clocked at half speed, while slow waves move
 * what it is seeded by and how busy it is.
 *
 * Bottom row, a hat of noise on every third pulse, the mix, an echo on the left
 * and the same in a room on the right.
 */
export const generative: RackPatch = {
  screws: 'knurled',
  size: { hp: 84, rows: 3 },
  cableColor: 'signal',
  autowire: true,
  wired,
  modules: [
    mounted({ id: 'power1', spec: grundtonPower, x: 0 }),
    mounted({ id: 'clock', spec: grundtonClock, x: 6, values: { tempo: TEMPO / 2 } }),
    mounted({ id: 'random', spec: tnyRnd, x: 10, values: { smooth: 1.5 } }),
    mounted({
      id: 'att',
      spec: grundtonAttenuverter,
      x: 18,
      values: { a_amount: 0.8, b_amount: 0.3 },
    }),
    mounted({ id: 'quantizer', spec: tnyQnt, x: 24, values: { scale: QUANTIZER_PENTATONIC } }),
    mounted({ id: 'glide', spec: tnySlew, x: 30, values: { rise: 0.03, fall: 0.03 } }),
    mounted({ id: 'lead', spec: grundtonOscillator, x: 36, values: { freq: 261.63 } }),
    mounted({
      id: 'leadFilter',
      spec: grundtonFilter,
      x: 46,
      values: { cutoff: 700, res: 0.42, amount: 2400 },
    }),

    mounted({ id: 'power2', spec: grundtonPower, x: 0, row: 1 }),
    mounted({ id: 'turns', spec: tnySwitch, x: 6, row: 1 }),
    mounted({
      id: 'leadEnv',
      spec: grundtonEnvelope,
      x: 12,
      row: 1,
      values: { attack: 0.005, decay: 0.28, sustain: 0, release: 0.3 },
    }),
    // Its second half trims the slow wave for Wednesday.
    mounted({ id: 'leadAmp', spec: grundtonAmp, x: 20, row: 1, values: { cv_2: 0.175 } }),
    mounted({
      id: 'wednesday',
      spec: wednesday,
      x: 26,
      row: 1,
      values: {
        x: 0.525,
        y: 0.2,
        density: 0.55,
        range: 1,
        loop: 16,
        algo: 3,
        scale: WEDNESDAY_PENTATONIC,
      },
    }),
    mounted({ id: 'bass', spec: grundtonOscillator, x: 50, row: 1, values: { freq: 65.41 } }),
    mounted({
      id: 'bassFilter',
      spec: grundtonFilter,
      x: 60,
      row: 1,
      values: { cutoff: 220, res: 0.47, amount: 2400 },
    }),
    mounted({
      id: 'bassEnv',
      spec: grundtonEnvelope,
      x: 68,
      row: 1,
      values: { attack: 0.003, decay: 0.2, sustain: 0.2, release: 0.12 },
    }),
    mounted({ id: 'bassAmp', spec: grundtonAmp, x: 76, row: 1 }),

    mounted({ id: 'power3', spec: grundtonPower, x: 0, row: 2 }),
    mounted({ id: 'drift', spec: grundtonLfo, x: 6, row: 2, values: { rate: 0.03 } }),
    mounted({ id: 'tides', spec: grundtonNoise, x: 14, row: 2 }),
    mounted({
      id: 'hatEnv',
      spec: grundtonEnvelope,
      x: 20,
      row: 2,
      values: { attack: 0.001, decay: 0.05, sustain: 0, release: 0.04 },
    }),
    mounted({ id: 'hatAmp', spec: grundtonAmp, x: 28, row: 2 }),
    mounted({
      id: 'mix',
      spec: grundtonMixer,
      x: 34,
      row: 2,
      values: { level1: 0.8, level2: 0.6, level3: 0.45, level4: 0, main: 0.8 },
    }),
    mounted({
      id: 'echo',
      spec: grundtonDelay,
      x: 42,
      row: 2,
      values: { time: ECHO, feedback: 0.45, mix: 0.35 },
    }),
    mounted({ id: 'room', spec: grundtonReverb, x: 48, row: 2, values: { decay: 3.5, mix: 0.35 } }),
    mounted({ id: 'out', spec: grundtonOut, x: 54, row: 2, values: { volume: 0.35 } }),
  ],
  cables: [
    // The rhythm: a division at a time, moved on every eighth pulse.
    time('clock.one', 'turns.in1'),
    time('clock.quarter', 'turns.in2'),
    time('clock.half', 'turns.in3'),
    time('clock.eighth', 'turns.step'),
    time('turns.out', 'random.clock'),
    time('turns.out', 'leadEnv.gate'),
    time('clock.half', 'wednesday.clock'),
    time('clock.quarter', 'hatEnv.gate'),

    lead('random.stepped', 'att.a_in'),
    lead('att.a_out', 'quantizer.in'),
    lead('quantizer.out', 'glide.in'),
    lead('glide.out', 'lead.voct'),
    lead('lead.tri', 'leadFilter.in'),
    lead('leadEnv.out', 'leadFilter.cv'),
    lead('leadFilter.out', 'leadAmp.in_1'),
    lead('leadEnv.out', 'leadAmp.cv_in_1'),
    lead('leadAmp.out_1', 'mix.in1'),

    bass('wednesday.note', 'bass.voct'),
    bass('wednesday.gate', 'bassEnv.gate'),
    bass('bass.saw', 'bassFilter.in'),
    bass('bassEnv.out', 'bassFilter.cv'),
    bass('bassFilter.out', 'bassAmp.in_1'),
    bass('bassEnv.out', 'bassAmp.cv_in_1'),
    bass('bassAmp.out_1', 'mix.in2'),

    hat('tides.white', 'hatAmp.in_1'),
    hat('hatEnv.out', 'hatAmp.cv_in_1'),
    hat('hatAmp.out_1', 'mix.in3'),

    wander('drift.slow', 'leadAmp.in_2'),
    wander('leadAmp.out_2', 'wednesday.x_in'),
    wander('random.smoothed', 'wednesday.y_in'),
    wander('drift.fast', 'att.b_in'),
    wander('att.b_out', 'wednesday.density_in'),

    cable('mix.out', 'echo.in', 'rose'),
    cable('echo.out', 'room.in', 'rose'),
    cable('echo.out', 'out.in_l', 'rose'),
    cable('room.out', 'out.in_r', 'rose'),
  ],
};
