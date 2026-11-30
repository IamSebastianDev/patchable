import {
  grundtonClock,
  grundtonDelay,
  grundtonOut,
  grundtonMixer,
  grundtonPower,
  grundtonSampler,
  grundtonSequencer,
} from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import { cable } from './cable.js';
import { mounted } from './mounted.js';

const TEMPO = 100;
/** A dotted eighth, which the echo repeats at. */
const ECHO = (60 / TEMPO) * 0.75;

/** What the sequencer's eight steps hold: a note for each, and which of them sound. */
const pattern = (notes: readonly number[], on: readonly number[]) =>
  Object.fromEntries(
    notes.flatMap((note, index) => [
      [`step${index + 1}`, note],
      [`on${index + 1}`, on[index]!],
    ]),
  );

const flat = [0, 0, 0, 0, 0, 0, 0, 0];
/** Counting eighths, the third and seventh steps are beats two and four. */
const backbeat = pattern(flat, [0, 0, 1, 0, 0, 0, 1, 0]);
const sixteenths = pattern(flat, [1, 0, 1, 1, 1, 0, 1, 1]);
/** A minor line, in semitones above the C the harp is brought down to. */
const melody = pattern([0, 7, 3, 10, 12, 7, 15, 10], [1, 1, 0, 1, 1, 0, 1, 1]);
/**
 * Not notes: the sequencer holds whole semitones, so each is a twelfth of the way into
 * the vocal. These are among those where there is singing straight away; 4, 7
 * and 10 begin in silence.
 */
const slices = pattern([0, 3, 6, 5, 8, 2, 11, 6], [1, 0, 0, 1, 0, 1, 0, 0]);

/** A sampler with a sound already picked on its screen. */
const sampler = (id: string, x: number, sound: string, values: Record<string, number> = {}) => ({
  ...mounted({ id, spec: grundtonSampler, x, row: 1, values }),
  choices: { 'screen.sample': `builtin:${sound}` },
});

const wired = {
  power1: ['clock', 'claps', 'hats', 'melody', 'chops', 'hat'],
  power2: ['kick', 'clap', 'harp', 'voice', 'echo', 'drums', 'mix', 'out'],
};

const time = (from: string, to: string) => cable(from, to, 'mustard');
const drum = (from: string, to: string) => cable(from, to, 'signal');
const tune = (from: string, to: string) => cable(from, to, 'moss');
const chop = (from: string, to: string) => cable(from, to, 'plum');

/**
 * Five samplers played by sequencers. On top the clock and what each counts.
 * Below the samplers: a bass drum on every beat, a clap on two and four,
 * hats between, a harp playing a line into an echo, and a vocal cut into slices
 * by a sequencer that moves where it starts. The mixers are at the right.
 *
 * Pick other sounds on the screens while it plays, or turn the voice's Length.
 */
export const sampling: RackPatch = {
  wired,
  modules: [
    mounted({ id: 'power1', spec: grundtonPower, x: 0 }),
    mounted({ id: 'clock', spec: grundtonClock, x: 6, values: { tempo: TEMPO } }),
    mounted({ id: 'claps', spec: grundtonSequencer, x: 10, values: backbeat }),
    mounted({ id: 'hats', spec: grundtonSequencer, x: 22, values: sixteenths }),
    mounted({ id: 'melody', spec: grundtonSequencer, x: 34, values: melody }),
    mounted({ id: 'chops', spec: grundtonSequencer, x: 46, values: slices }),
    mounted({
      id: 'echo',
      spec: grundtonDelay,
      x: 58,
      values: { time: ECHO, feedback: 0.45, mix: 0.35 },
    }),

    sampler('kick', 0, 'kick', { length: 0.4 }),
    sampler('clap', 14, 'clap'),
    sampler('hat', 28, 'hat'),
    sampler('harp', 42, 'harp', { tune: -12, length: 0.3 }),
    // The vocal is in B flat minor, and two semitones up joins the harp in C.
    sampler('voice', 56, 'voice', { length: 0.06, tune: 2 }),

    mounted({ id: 'power2', spec: grundtonPower, x: 64 }),
    mounted({
      id: 'drums',
      spec: grundtonMixer,
      x: 70,
      values: { level1: 0.9, level2: 0.5, level3: 0.3, level4: 0.7, main: 0.8 },
    }),
    mounted({
      id: 'mix',
      spec: grundtonMixer,
      x: 70,
      row: 1,
      values: { level1: 0.8, level2: 0.55, level3: 0, level4: 0, main: 0.8 },
    }),
    mounted({ id: 'out', spec: grundtonOut, x: 78, row: 1, values: { volume: 0.55 } }),
  ],
  cables: [
    time('clock.quarter', 'kick.trig'),
    time('clock.half', 'claps.clock'),
    time('clock.one', 'hats.clock'),
    time('clock.half', 'melody.clock'),
    time('clock.half', 'chops.clock'),

    drum('claps.gate', 'clap.trig'),
    drum('hats.gate', 'hat.trig'),
    drum('kick.out', 'drums.in1'),
    drum('clap.out', 'drums.in2'),
    drum('hat.out', 'drums.in3'),

    tune('melody.cv', 'harp.pitch'),
    tune('melody.gate', 'harp.trig'),
    tune('harp.out', 'echo.in'),
    tune('echo.out', 'mix.in2'),

    chop('chops.cv', 'voice.start_cv'),
    chop('chops.gate', 'voice.trig'),
    chop('voice.out', 'drums.in4'),

    drum('drums.out', 'mix.in1'),
    drum('mix.out', 'out.in_l'),
  ],
};
