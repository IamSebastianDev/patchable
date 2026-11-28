import { mkClk, mkClouds, mkLfo, mkLoud, mkMix, mkPwr, mkSample, mkSeq } from '@patchable/modules';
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
  power1: ['clock', 'melody', 'harp', 'drift', 'breath'],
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
 * holds the vocal from the library, an octave down, and wanders through it.
 *
 * Press Freeze on the first cloud to hold what the harp has just played, then
 * turn its Pitch, Size and Density.
 */
export const clouds: RackPatch = {
  wired,
  modules: [
    mounted({ id: 'power1', spec: mkPwr, x: 0 }),
    mounted({ id: 'clock', spec: mkClk, x: 6, values: { tempo: 72, ticks: 2 } }),
    mounted({ id: 'melody', spec: mkSeq, x: 14, values: line }),
    {
      ...mounted({ id: 'harp', spec: mkSample, x: 26, values: { tune: -12, length: 0.6 } }),
      choices: { 'screen.sample': 'builtin:harp' },
    },
    mounted({ id: 'drift', spec: mkLfo, x: 40, values: { rate: 0.02, level: 0.8 } }),
    mounted({ id: 'breath', spec: mkLfo, x: 48, values: { rate: 0.07, level: 0.2 } }),
    mounted({ id: 'power2', spec: mkPwr, x: 56 }),

    mounted({
      id: 'echoes',
      spec: mkClouds,
      x: 0,
      row: 1,
      values: {
        position: 0.12,
        size: 0.55,
        density: 0.6,
        texture: 0.75,
        blend: 0.55,
        spread: 0.9,
        feedback: 0.35,
        reverb: 0.55,
      },
    }),
    {
      ...mounted({
        id: 'choir',
        spec: mkClouds,
        x: 18,
        row: 1,
        values: {
          position: 0.05,
          size: 0.72,
          // Two down to the harp's key, and an octave below that.
          tune: -10,
          density: 0.5,
          texture: 0.9,
          blend: 1,
          spread: 0.8,
          reverb: 0.7,
        },
      }),
      choices: { 'screen.sample': 'builtin:voice' },
    },
    mounted({ id: 'left', spec: mkMix, x: 36, row: 1, values: levels }),
    mounted({ id: 'right', spec: mkMix, x: 44, row: 1, values: levels }),
    mounted({ id: 'out', spec: mkLoud, x: 52, row: 1, values: { volume: 0.75 } }),
  ],
  cables: [
    notesCable('clock.one', 'melody.clock'),
    notesCable('melody.cv', 'harp.pitch'),
    notesCable('melody.gate', 'harp.trig'),

    sound('harp.out', 'echoes.in_l'),

    motion('drift.uni', 'choir.pos_cv'),
    motion('breath.bi', 'echoes.size_cv'),

    stereo('echoes.out_l', 'left.in1'),
    stereo('choir.out_l', 'left.in2'),
    stereo('echoes.out_r', 'right.in1'),
    stereo('choir.out_r', 'right.in2'),
    stereo('left.out', 'out.l'),
    stereo('right.out', 'out.r'),
  ],
};
