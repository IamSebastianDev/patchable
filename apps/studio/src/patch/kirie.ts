import {
  enso,
  grundtonOut,
  grundtonPower,
  grundtonSequencer,
  kodama,
  matsu,
  nami,
  take,
  tsuki,
  tsuru,
} from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import { cable } from './cable.js';
import { mounted } from './mounted.js';

/** A line in D minor pentatonic, in semitones above the D the crane is tuned to. */
const notes = [0, 12, 7, 3, 10, 5, 15, 7];
const sounding = [1, 1, 0, 1, 1, 0, 1, 1];
const line = Object.fromEntries(
  notes.flatMap((note, index) => [
    [`step${index + 1}`, note],
    [`on${index + 1}`, sounding[index]!],
  ]),
);

const wired = {
  power: ['clock', 'melody', 'wave', 'voice', 'gate', 'shape', 'amps', 'echo', 'out'],
};

const timing = (from: string, to: string) => cable(from, to, 'mustard');
const sound = (from: string, to: string) => cable(from, to, 'moss');
const motion = (from: string, to: string) => cable(from, to, 'plum');

/**
 * One voice, through all of Kirie, in one row of wood. The pine counts a swung
 * line for the sequencer, and the crane sings it. Each note strikes the circle and
 * raises the moon's envelope on the bamboo, and the mountain answers. The wave
 * slowly opens the circle, and through the second channel of the bamboo makes
 * the echoes waver.
 *
 * Turn Ensō's Open and Decay, Kodama's Repeat, or Take's second Level for more
 * warble.
 */
export const kirie: RackPatch = {
  screws: 'slit',
  caseStyle: 'wood',
  size: { hp: 80, rows: 1 },
  cableColor: 'rust',
  autowire: true,
  wired,
  modules: [
    mounted({ id: 'power', spec: grundtonPower, x: 0 }),
    mounted({ id: 'clock', spec: matsu, x: 6, values: { tempo: 96, swing: 0.25 } }),
    mounted({ id: 'melody', spec: grundtonSequencer, x: 14, values: line }),
    mounted({ id: 'wave', spec: nami, x: 26, values: { rate: 0.07, shape: 0.2 } }),
    mounted({ id: 'voice', spec: tsuru, x: 34, values: { pitch: 146.83 } }),
    mounted({ id: 'gate', spec: enso, x: 42, values: { open: 0.2, decay: 0.45, amount: 0.35 } }),
    mounted({
      id: 'shape',
      spec: tsuki,
      x: 50,
      values: { attack: 0.005, decay: 0.25, sustain: 0.5, release: 0.35, curve: 0.7 },
    }),
    mounted({
      id: 'amps',
      spec: take,
      x: 58,
      values: { level1: 0, amount1: 1, level2: 0.08, amount2: 0 },
    }),
    mounted({
      id: 'echo',
      spec: kodama,
      x: 66,
      // Three sixteenths at this tempo.
      values: { time: 0.47, repeat: 0.55, warp: 0.08, mix: 0.35 },
    }),
    mounted({ id: 'out', spec: grundtonOut, x: 74, values: { volume: 0.6 } }),
  ],
  cables: [
    timing('clock.one', 'melody.clock'),
    timing('melody.cv', 'voice.voct'),
    timing('melody.gate', 'gate.strike'),
    timing('melody.gate', 'shape.gate'),

    sound('voice.saw', 'gate.in'),
    sound('gate.out', 'amps.in1'),
    sound('amps.out1', 'echo.in'),
    sound('echo.out', 'out.in_l'),

    motion('shape.out', 'amps.cv1'),
    motion('wave.uni', 'gate.cv'),
    motion('wave.bi', 'amps.in2'),
    motion('amps.out2', 'echo.cv'),
  ],
};
