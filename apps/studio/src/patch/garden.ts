import {
  drizzle,
  grundtonClock,
  grundtonLogic,
  grundtonMixer,
  grundtonOut,
  grundtonPower,
  grundtonSampler,
  halos,
  split,
  tnyAtt,
  tnyQnt,
  tnyRnd,
  grundtonLfo,
} from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import { cable } from './cable.js';
import { mounted } from './mounted.js';
import { withBlanks } from './with-blanks.js';

const size = { hp: 100, rows: 2 };

/** Beats a minute, which are slow ones: everything is counted in whole seconds. */
const TEMPO = 50;
/** Minor pentatonic, by its number on TNY QNT. */
const PENTATONIC = 4;

/** A slow line in C minor on Split, in semitones above its tonic, and which steps sound. */
const notes = [0, 7, 3, 10, 12, 5, 15];
const sounding = [1, 0, 1, 0, 1, 0, 1];
const line = Object.fromEntries(
  notes.flatMap((note, index) => [
    [`note${index + 1}`, note],
    [`play${index + 1}`, sounding[index]!],
  ]),
);

/** A sampler with a sound already picked on its screen. */
const sampler = (id: string, row: number, x: number, sound: string, values = {}) => ({
  ...mounted({ id, spec: grundtonSampler, x, row, values }),
  choices: { 'screen.sample': `builtin:${sound}` },
});

const wired = {
  power1: ['clock', 'random', 'quantizer', 'chance', 'harp', 'line', 'bass', 'voice'],
  power2: ['rain', 'birds', 'bed', 'garden', 'cloud', 'drift', 'amount', 'space', 'out'],
};

/** The time, the two harps, the voice and the weather, what moves and the stereo. */
const time = (from: string, to: string) => cable(from, to, 'mustard');
const harps = (from: string, to: string) => cable(from, to, 'moss');
const weather = (from: string, to: string) => cable(from, to, 'teal');
const motion = (from: string, to: string) => cable(from, to, 'plum');
const stereo = (from: string, to: string) => cable(from, to, 'cobalt');

/**
 * A garden of samples, tended by chance and left to grow.
 *
 * On top, a very slow clock. A random voltage, snapped to a minor pentatonic
 * scale, plays a harp one note at a time; a seven step line plays a second harp
 * an octave beneath it. Below, a vocal is cut into slices, rain falls once in a
 * while and birds are let in only when two clocks happen to coincide. A random
 * voltage decides where in each sound it begins, so it never plays the same
 * twice.
 *
 * Everything is mixed and then pulled apart into grains by Drizzle, whose
 * position drifts on a slow wave, and held in the air by Halos.
 *
 * Pick other sounds on the screens while it plays, or press Freeze on Drizzle
 * and Halos to hold a moment.
 */
export const garden: RackPatch = {
  screws: 'knurled',
  size,
  cableColor: 'signal',
  wired,
  modules: withBlanks({
    size,
    modules: [
      mounted({ id: 'power1', spec: grundtonPower, x: 0 }),
      mounted({ id: 'clock', spec: grundtonClock, x: 6, values: { tempo: TEMPO } }),
      mounted({ id: 'random', spec: tnyRnd, x: 10, values: { smooth: 0.8 } }),
      mounted({ id: 'quantizer', spec: tnyQnt, x: 12, values: { scale: PENTATONIC } }),
      mounted({ id: 'chance', spec: grundtonLogic, x: 14 }),
      sampler('harp', 0, 18, 'harp', { tune: 0, length: 0.5 }),
      mounted({ id: 'line', spec: split, x: 32, values: line }),
      sampler('bass', 0, 48, 'harp', { tune: -12, length: 0.8 }),
      sampler('voice', 0, 62, 'voice', { tune: 2, length: 0.06 }),

      mounted({ id: 'power2', spec: grundtonPower, row: 1, x: 0 }),
      sampler('rain', 1, 6, 'rain', { length: 1 }),
      sampler('birds', 1, 20, 'birds', { length: 0.4 }),
      mounted({
        id: 'bed',
        spec: grundtonMixer,
        row: 1,
        x: 34,
        values: { level1: 0.5, level2: 0.4, level3: 0, level4: 0, main: 0.8 },
      }),
      mounted({
        id: 'garden',
        spec: grundtonMixer,
        row: 1,
        x: 42,
        values: { level1: 0.7, level2: 0.8, level3: 0.35, level4: 0.8, main: 0.8 },
      }),
      mounted({
        id: 'cloud',
        spec: drizzle,
        row: 1,
        x: 50,
        values: { position: 0.3, size: 0.6, density: 0.3, texture: 0.7, blend: 0.6 },
      }),
      mounted({ id: 'drift', spec: grundtonLfo, row: 1, x: 68, values: { rate: 0.03 } }),
      mounted({ id: 'amount', spec: tnyAtt, row: 1, x: 72, values: { amount: 0.4 } }),
      mounted({
        id: 'space',
        spec: halos,
        row: 1,
        x: 74,
        values: { decay: 12, mix: 0.45, shimmer: 0.15 },
      }),
      mounted({ id: 'out', spec: grundtonOut, row: 1, x: 92, values: { volume: 0.5 } }),
    ],
  }),
  cables: [
    // Every beat is a second or so: the harps move on what is a few of them.
    time('clock.half', 'random.clock'),
    time('clock.quarter', 'line.clock'),
    time('clock.one', 'voice.trig'),
    time('clock.eighth', 'rain.trig'),
    time('clock.half', 'chance.a'),
    time('random.gate', 'chance.b'),
    time('chance.and', 'birds.trig'),

    harps('random.stepped', 'quantizer.in'),
    harps('quantizer.out', 'harp.pitch'),
    harps('random.gate', 'harp.trig'),
    harps('line.pitch', 'bass.pitch'),
    harps('line.gate', 'bass.trig'),

    weather('random.smoothed', 'voice.start_cv'),
    weather('random.smoothed', 'birds.start_cv'),
    weather('rain.out', 'bed.in1'),
    weather('birds.out', 'bed.in2'),

    stereo('harp.out', 'garden.in1'),
    stereo('bass.out', 'garden.in2'),
    stereo('voice.out', 'garden.in3'),
    stereo('bed.out', 'garden.in4'),
    stereo('garden.out', 'cloud.in_l'),
    stereo('cloud.out_l', 'space.in_l'),
    stereo('cloud.out_r', 'space.in_r'),
    stereo('space.out_l', 'out.in_l'),
    stereo('space.out_r', 'out.in_r'),

    motion('drift.slow', 'amount.in'),
    motion('amount.out', 'cloud.pos_cv'),
  ],
};
