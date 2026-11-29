import type { NodeManifest } from '@patchable/spec';

/** The ways it can make a sound, in the order a switch steps through them. */
const models = [
  // Pitched.
  'analog',
  'fold',
  'fm',
  'grain',
  'additive',
  'table',
  'chord',
  'speech',
  // Noise and percussion.
  'swarm',
  'noise',
  'particle',
  'string',
  'modal',
  'kick',
  'snare',
  'hat',
] as const;

const macroKnob = { type: 'value', cv: true, default: 0.5, min: 0, max: 1 } as const;

/**
 * One voice that can be several instruments. `model` picks how the sound is made,
 * and `modelCv` steps on from it by whole models, round and round;
 * and `harmonics`, `timbre` and `morph` shape it, each meaning something of its
 * own to each model; their `Cv` inputs add to them. `pitch` is 1 per octave on top
 * of `tune`, in semitones from C3. While `drone` is on it sounds without end;
 * otherwise each rise of `trigger` plays a note that dies away over `decay`
 * seconds, brighter while louder. `aux` is a second take on the same sound.
 */
export const macro = {
  type: 'macro',
  draw: 40,
  inputs: {
    pitch: { type: 'sig' },
    trigger: { type: 'sig', gate: true },
    drone: { type: 'sig', gate: true },
    harmonicsCv: { type: 'sig' },
    timbreCv: { type: 'sig' },
    morphCv: { type: 'sig' },
    modelCv: { type: 'sig' },
    model: { type: 'enum', options: models, default: 'analog' },
    tune: { type: 'value', cv: true, default: 0, min: -36, max: 36 },
    harmonics: macroKnob,
    timbre: macroKnob,
    morph: macroKnob,
    decay: { type: 'value', cv: true, default: 0.5, min: 0.02, max: 4 },
  },
  outputs: { out: { type: 'sig' }, aux: { type: 'sig' } },
} as const satisfies NodeManifest;
