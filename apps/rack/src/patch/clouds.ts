import {
  grundtonClock,
  drizzle,
  grundtonAmp,
  grundtonLfo,
  grundtonOut,
  grundtonMixer,
  grundtonPower,
  grundtonSampler,
  grundtonSequencer,
} from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import { cable } from './cable.js';
import { mounted } from './mounted.js';

/** A slow line in C minor, in semitones above the C the harp is brought down to. */
const notes = [0, 7, 15, 10, 3, 12, 7, 19];
const sounding = [1, 0, 1, 0, 1, 0, 0, 1];
const line = Object.fromEntries(
  notes.flatMap((note, index) => [
    [`step${index + 1}`, note],
    [`on${index + 1}`, sounding[index]!],
  ]),
);

const wired = {
  power1: ['clock', 'melody', 'harp', 'drift', 'breath', 'trim'],
  power2: ['echoes', 'choir', 'left', 'right', 'out'],
};

const notesCable = (from: string, to: string) => cable(from, to, 'mustard');
const sound = (from: string, to: string) => cable(from, to, 'moss');
const motion = (from: string, to: string) => cable(from, to, 'plum');
const stereo = (from: string, to: string) => cable(from, to, 'cobalt');

/** The two sides of the mix are set alike. */
const levels = { level1: 0.8, level2: 0.55, level3: 0, level4: 0, main: 0.8 };

/**
 * Two granular clouds. On top, a harp playing a slow line, and two very slow
 * waves. Below, one cloud takes the harp as it plays and scatters it; the other
 * takes it an octave further down, and wanders through it.
 *
 * Press Freeze on the first cloud to hold what the harp has just played, then
 * turn its Pitch, Size and Density.
 */
export const clouds: RackPatch = {
  wired,
  modules: [
    mounted({ id: 'power1', spec: grundtonPower, x: 0 }),
    mounted({ id: 'clock', spec: grundtonClock, x: 6, values: { tempo: 36 } }),
    mounted({ id: 'melody', spec: grundtonSequencer, x: 10, values: line }),
    {
      ...mounted({ id: 'harp', spec: grundtonSampler, x: 22, values: { tune: -12, length: 0.6 } }),
      choices: { 'screen.sample': 'builtin:harp' },
    },
    mounted({ id: 'drift', spec: grundtonLfo, x: 36, values: { rate: 0.02 } }),
    mounted({ id: 'breath', spec: grundtonLfo, x: 40, values: { rate: 0.07 } }),
    // How far each of the two waves reaches.
    mounted({ id: 'trim', spec: grundtonAmp, x: 44, values: { cv_1: 0.4, cv_2: 0.2 } }),
    mounted({ id: 'power2', spec: grundtonPower, x: 52 }),

    mounted({
      id: 'echoes',
      spec: drizzle,
      x: 0,
      row: 1,
      values: {
        position: 0.12,
        size: 0.55,
        density: 0.6,
        texture: 0.75,
        blend: 0.55,
      },
    }),
    mounted({
      id: 'choir',
      spec: drizzle,
      x: 18,
      row: 1,
      values: {
        // Where the slow wave swings around.
        position: 0.45,
        size: 0.72,
        // Two down to the harp's key, and an octave below that.
        tune: -10,
        density: 0.5,
        texture: 0.9,
        blend: 1,
      },
    }),
    mounted({ id: 'left', spec: grundtonMixer, x: 36, row: 1, values: levels }),
    mounted({ id: 'right', spec: grundtonMixer, x: 44, row: 1, values: levels }),
    mounted({ id: 'out', spec: grundtonOut, x: 52, row: 1, values: { volume: 0.75 } }),
  ],
  cables: [
    notesCable('clock.one', 'melody.clock'),
    notesCable('melody.cv', 'harp.pitch'),
    notesCable('melody.gate', 'harp.trig'),

    sound('harp.out', 'echoes.in_l'),
    sound('harp.out', 'choir.in_l'),

    motion('drift.slow', 'trim.in_1'),
    motion('trim.out_1', 'choir.pos_cv'),
    motion('breath.slow', 'trim.in_2'),
    motion('trim.out_2', 'echoes.size_cv'),

    stereo('echoes.out_l', 'left.in1'),
    stereo('choir.out_l', 'left.in2'),
    stereo('echoes.out_r', 'right.in1'),
    stereo('choir.out_r', 'right.in2'),
    stereo('left.out', 'out.in_l'),
    stereo('right.out', 'out.in_r'),
  ],
};
