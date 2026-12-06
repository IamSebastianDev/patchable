import {
  baaam,
  baaamTss,
  baaath,
  cinisAcris,
  grundtonAmp,
  grundtonMixer,
  grundtonOut,
  grundtonPower,
  grundtonReverb,
  grundtonScope,
  kodama,
  nami,
  sliph,
  solAndNox,
  wednesdayRedux,
} from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import { cable } from './cable.js';
import { mounted } from './mounted.js';
import { withBlanks } from './with-blanks.js';

const size = { hp: 96, rows: 2 };

/** Markov, by its number on Wednesday Redux, and the minor scale. */
const MARKOV = 2;
const MINOR = 1;

const wired = {
  power1: ['machine', 'pad', 'filter', 'pump', 'amp', 'sway'],
  power2: ['kick', 'hats', 'grit', 'echo', 'scope', 'mix', 'room', 'out'],
};

/** The notes, the pad, what opens it and the drums. */
const notes = (from: string, to: string) => cable(from, to, 'mustard');
const synth = (from: string, to: string) => cable(from, to, 'moss');
const opening = (from: string, to: string) => cable(from, to, 'plum');
const drums = (from: string, to: string) => cable(from, to, 'signal');
const mixing = (from: string, to: string) => cable(from, to, 'rose');

/**
 * A machine that plays itself, in two rows.
 *
 * On top, Wednesday Redux, a generative sequencer that makes its own notes and
 * rhythms from three knobs, plays Sol and Nox, two oscillators that beat against
 * one another. They go through the two filters of Sliph in a row, which an
 * envelope opens on each note, and an amplifier, and a slow wave moves the pulse
 * width and the resonance. The scope watches the pad on its way to the echo.
 *
 * Below, the same machine's beat and ticks play a kick, through a stage of
 * clipping, and a hat that opens on accents. The mixer, a room, the output.
 *
 * Turn X, Y and the density knob on Wednesday while it plays, and pick another Way.
 */
export const machine: RackPatch = {
  screws: 'knurled',
  size,
  cableColor: 'signal',
  wired,
  modules: withBlanks({
    size,
    modules: [
      mounted({ id: 'power1', spec: grundtonPower, x: 0 }),
      mounted({
        id: 'machine',
        spec: wednesdayRedux,
        x: 6,
        values: { tempo: 118, way: MARKOV, scale: MINOR, x: 0.55, y: 0.3, density: 0.7 },
      }),
      mounted({
        id: 'pad',
        spec: solAndNox,
        x: 24,
        values: {
          mix_a_ramp: 0.7,
          mix_a_sub: 0.5,
          mix_b_ramp: 0.7,
          mix_b_pulse: 0.3,
          mix_b_sub: 0.5,
        },
      }),
      mounted({
        id: 'filter',
        spec: sliph,
        x: 40,
        values: {
          frequency1: 300,
          resonance1: 0.35,
          frequency_amount1: 0.5,
          resonance_amount1: 0.3,
          // In a row, with the second filter taking the edge off.
          routing: 1,
          frequency2: 5000,
          resonance2: 0.1,
          drive2: 0.3,
        },
      }),
      mounted({
        id: 'pump',
        spec: baaath,
        x: 58,
        values: { attack: 0.005, decay: 0.3, sustain: 0.35, release: 0.2 },
      }),
      mounted({ id: 'amp', spec: grundtonAmp, x: 66 }),
      mounted({ id: 'sway', spec: nami, x: 72, values: { rate: 0.12, shape: 0.2 } }),

      mounted({ id: 'power2', spec: grundtonPower, row: 1, x: 0 }),
      mounted({ id: 'kick', spec: baaam, row: 1, x: 6, values: { tune: 45, decay: 0.5 } }),
      mounted({ id: 'hats', spec: baaamTss, row: 1, x: 14 }),
      mounted({ id: 'grit', spec: cinisAcris, row: 1, x: 22, values: { gain_stage_1: 3 } }),
      mounted({
        id: 'echo',
        spec: kodama,
        row: 1,
        x: 28,
        // A dotted eighth at the machine's tempo.
        values: { time: (60 / 118) * 0.75, repeat: 0.5, warp: 0.2, mix: 0.3 },
      }),
      mounted({ id: 'scope', spec: grundtonScope, row: 1, x: 36, values: { time: 0.02 } }),
      mounted({
        id: 'mix',
        spec: grundtonMixer,
        row: 1,
        x: 50,
        values: { level1: 0.6, level2: 0.75, level3: 0.3, level4: 0, main: 0.8 },
      }),
      mounted({ id: 'room', spec: grundtonReverb, row: 1, x: 58, values: { decay: 3, mix: 0.25 } }),
      mounted({ id: 'out', spec: grundtonOut, row: 1, x: 64, values: { volume: 0.3 } }),
    ],
  }),
  cables: [
    notes('machine.note', 'pad.voct_a'),
    notes('machine.gate', 'pump.gate'),
    notes('machine.loop', 'sway.reset'),

    synth('pad.mix', 'filter.in1'),
    synth('filter.main', 'amp.in_1'),
    synth('amp.out_1', 'scope.a_in'),
    synth('scope.a_thru', 'echo.in'),

    opening('pump.out', 'filter.frequency_cv1'),
    opening('pump.out', 'amp.cv_in_1'),
    opening('sway.bi', 'pad.width_cv_a'),
    opening('sway.uni', 'filter.resonance_cv1'),

    drums('machine.beat', 'kick.trig_in'),
    drums('kick.kick_out', 'grit.in'),
    drums('machine.tick', 'hats.trig_in'),
    drums('machine.acc', 'hats.open_in'),

    mixing('echo.out', 'mix.in1'),
    mixing('grit.out_stage_1', 'mix.in2'),
    mixing('hats.hats_out', 'mix.in3'),
    mixing('mix.out', 'room.in'),
    mixing('room.out', 'out.in_l'),
    mixing('room.out_r', 'out.in_r'),
  ],
};
