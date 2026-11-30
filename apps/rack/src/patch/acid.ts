import {
  grundtonEnvelope,
  grundtonClock,
  grundtonDelay,
  grundtonDrum,
  grundtonFilter,
  grundtonOut,
  grundtonMixer,
  grundtonPower,
  grundtonScope,
  grundtonSequencer,
  tnySlew,
  grundtonOscillator,
  grundtonAmp,
  sequencer8x,
} from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import { cable } from './cable.js';
import { mounted } from './mounted.js';

const TEMPO = 128;
/** A dotted eighth, which the echo repeats at. */
const ECHO = (60 / TEMPO) * 0.75;

/** The line on Sequencer 8x, in semitones above its lowest, and which steps sound. */
const notes = [0, 0, 12, 0, 3, 10, 0, 15];
const pads = [1, 1, 1, 0, 1, 1, 0, 1];
const line = Object.fromEntries(
  notes.flatMap((note, index) => [
    [`knob${index + 1}`, note],
    [`button${index + 1}`, pads[index]!],
  ]),
);

/** The sequencer counts eighths here, so its third and seventh steps are beats two and four. */
const backbeat = Object.fromEntries(
  notes.map((_, index) => [`on${index + 1}`, index === 2 || index === 6 ? 1 : 0]),
);

/** Which of Grundton Drum's sounds is which. */
const KICK = 0;
const HAT = 2;
const CLAP = 4;

const wired = {
  power1: ['steps', 'clock', 'glide', 'vco', 'filter', 'sweep', 'shape', 'vca'],
  power2: ['echo', 'scope', 'kick', 'hat', 'clap', 'backbeat', 'mix', 'out'],
};

/** The timing, the acid line, what moves it and the drums. */
const time = (from: string, to: string) => cable(from, to, 'mustard');
const acidLine = (from: string, to: string) => cable(from, to, 'moss');
const shaping = (from: string, to: string) => cable(from, to, 'plum');
const drums = (from: string, to: string) => cable(from, to, 'signal');

/**
 * Acid house in three rows. On top, the line on Sequencer 8x. In the middle, its
 * voice: a saw that slides from note to note into a filter close to ringing,
 * thrown open on each note, with the scope watching it and an echo after. Below,
 * a kick on every beat, hats on the sixteenths and a clap on two and four.
 *
 * Turn the filter's frequency and resonance while it plays.
 */
export const acid: RackPatch = {
  screws: 'knurled',
  size: { hp: 84, rows: 3, utility: [0] },
  cableColor: 'signal',
  autowire: true,
  wired,
  modules: [
    mounted({ id: 'steps', spec: sequencer8x, x: 0, values: line }),

    mounted({ id: 'power1', spec: grundtonPower, x: 0, row: 1 }),
    mounted({ id: 'clock', spec: grundtonClock, x: 6, row: 1, values: { tempo: TEMPO } }),
    mounted({ id: 'glide', spec: tnySlew, x: 10, row: 1, values: { rise: 0.04, fall: 0.04 } }),
    mounted({
      id: 'vco',
      spec: grundtonOscillator,
      x: 12,
      row: 1,
      values: { freq: 55, tune: 0 },
    }),
    mounted({
      id: 'filter',
      spec: grundtonFilter,
      x: 22,
      row: 1,
      values: { cutoff: 180, res: 0.59, amount: 3600 },
    }),
    mounted({
      id: 'sweep',
      spec: grundtonEnvelope,
      x: 30,
      row: 1,
      values: { attack: 0.003, decay: 0.18, sustain: 0, release: 0.1 },
    }),
    mounted({
      id: 'shape',
      spec: grundtonEnvelope,
      x: 38,
      row: 1,
      values: { attack: 0.003, decay: 0.4, sustain: 0.6, release: 0.05 },
    }),
    mounted({ id: 'vca', spec: grundtonAmp, x: 46, row: 1, values: { cv_1: 0 } }),
    mounted({
      id: 'scope',
      spec: grundtonScope,
      x: 52,
      row: 1,
      values: { time: 0.02, a_scale: 0.8 },
    }),

    mounted({ id: 'power2', spec: grundtonPower, x: 0, row: 2 }),
    mounted({ id: 'kick', spec: grundtonDrum, x: 6, row: 2, values: { sound: KICK, decay: 1.5 } }),
    mounted({ id: 'hat', spec: grundtonDrum, x: 14, row: 2, values: { sound: HAT, decay: 0.8 } }),
    mounted({ id: 'clap', spec: grundtonDrum, x: 22, row: 2, values: { sound: CLAP } }),
    mounted({ id: 'backbeat', spec: grundtonSequencer, x: 30, row: 2, values: backbeat }),
    mounted({
      id: 'echo',
      spec: grundtonDelay,
      x: 42,
      row: 2,
      values: { time: ECHO, feedback: 0.4, mix: 0.25 },
    }),
    mounted({
      id: 'mix',
      spec: grundtonMixer,
      x: 48,
      row: 2,
      values: { level1: 0.3, level2: 0.8, level3: 0.18, level4: 0.35, main: 0.8 },
    }),
    mounted({ id: 'out', spec: grundtonOut, x: 56, row: 2, values: { volume: 0.3 } }),
  ],
  cables: [
    time('clock.one', 'steps.clock'),
    time('clock.one', 'hat.gate_in'),
    time('clock.quarter', 'kick.gate_in'),
    time('clock.half', 'backbeat.clock'),
    time('backbeat.gate', 'clap.gate_in'),

    acidLine('steps.out_pitch', 'glide.in'),
    acidLine('glide.out', 'vco.voct'),
    acidLine('vco.saw', 'filter.in'),
    acidLine('filter.out', 'vca.in_1'),
    acidLine('vca.out_1', 'scope.a_in'),
    acidLine('scope.a_thru', 'echo.in'),
    acidLine('echo.out', 'mix.in1'),

    shaping('steps.out_gate', 'sweep.gate'),
    shaping('steps.out_gate', 'shape.gate'),
    shaping('sweep.out', 'filter.cv'),
    shaping('shape.out', 'vca.cv_in_1'),

    drums('kick.out', 'mix.in2'),
    drums('hat.out', 'mix.in3'),
    drums('clap.out', 'mix.in4'),
    drums('mix.out', 'out.in_l'),
  ],
};
