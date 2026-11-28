import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  model: ['Model', 'How the sound is made.'],
  tune: ['Tune', 'The note, in semitones from C3.'],
  harmonics: [
    'Harmonics',
    'Analog: detune. Fold: lopsidedness. FM: ratio. Chord: which one. Table: bank. Additive: fewer evens. String: ring. Noise: filter type.',
  ],
  timbre: [
    'Timbre',
    'Analog: pulse width. Fold: how hard. FM: depth. Chord: inversion. Table: wave. Additive: peak. String: brightness. Noise: rate.',
  ],
  morph: [
    'Morph',
    'Analog: saw to pulse. FM: feedback. Fold, chord: sine to saw. Table: steps. Additive: spread. String: soft pluck. Noise: resonance.',
  ],
  decay: ['Decay', 'Seconds a struck note takes to die away.'],
  drone: ['Drone', 'On, it sounds without end; off, it waits to be struck.'],
  voct: ['V/Oct', 'The pitch, 1 per octave, added to Tune.'],
  trig: ['Trig', 'Plays a note while Drone is off.'],
  harmonics_cv: ['Harmonics CV', 'Added to Harmonics.'],
  timbre_cv: ['Timbre CV', 'Added to Timbre.'],
  morph_cv: ['Morph CV', 'Added to Morph.'],
  out: ['Out', 'The sound.'],
  aux: ['Aux', 'A second take on the same sound, different for each model.'],
};

const macros = [
  { id: 'harmonics', text: 'Harmonics', x: 45, y: 158 },
  { id: 'timbre', text: 'Timbre', x: 135, y: 158 },
  { id: 'morph', text: 'Morph', x: 45, y: 222 },
];

const jacks = [
  { id: 'voct', dir: 'in', text: 'V/Oct', x: 24, y: 280 },
  { id: 'trig', dir: 'in', text: 'Trig', x: 68, y: 280 },
  { id: 'harmonics_cv', dir: 'in', text: 'Harm', x: 112, y: 280 },
  { id: 'timbre_cv', dir: 'in', text: 'Timb', x: 156, y: 280 },
  { id: 'morph_cv', dir: 'in', text: 'Morph', x: 24, y: 332 },
  { id: 'out', dir: 'out', text: 'Out', x: 112, y: 332 },
  { id: 'aux', dir: 'out', text: 'Aux', x: 156, y: 332 },
] as const;

/**
 * One voice, several instruments: pick a model and shape it with three knobs. It
 * drones until Drone is off, and then each trigger plays a note of its own, with
 * no envelope or VCA needed.
 */
export const mkMacro: ModuleSpec = withParts(parts)({
  name: 'MK MACRO',
  description: 'Macro oscillator with eight ways of making a sound.',
  label: 'MK MACRO',
  category: 'Sources',
  hp: 12,
  color: 'linen',
  finish: 'machined',
  controls: [
    { id: 'screen', kind: 'display', x: 90, y: 50, size: 140, height: 28, style: 'lcd' },
    {
      id: 'model',
      kind: 'switch',
      appearance: 'rotary',
      style: 'pointer',
      options: ['analog', 'fold', 'fm', 'chord', 'table', 'additive', 'string', 'noise'],
      labels: ['Analog', 'Fold', 'FM', 'Chord', 'Table', 'Additive', 'String', 'Noise'],
      default: 'analog',
      x: 45,
      y: 98,
    },
    { id: 'tune', kind: 'knob', x: 135, y: 98, min: -36, max: 36, default: 0, size: 34 },
    ...macros.map(({ id, x, y }) => ({
      id,
      kind: 'knob' as const,
      x,
      y,
      min: 0,
      max: 1,
      default: 0.5,
      size: 36,
    })),
    {
      id: 'decay',
      kind: 'knob',
      x: 135,
      y: 222,
      min: 0.02,
      max: 4,
      default: 0.5,
      size: 36,
      curve: 'exp',
      format: 'time',
    },
    { id: 'drone', kind: 'button', shape: 'square', mode: 'toggle', default: true, x: 90, y: 222 },
    { id: 'tune_name', kind: 'label', text: 'Tune', x: 135, y: 124 },
    ...macros.map(({ id, text, x, y }) => ({
      id: `${id}_name`,
      kind: 'label' as const,
      text,
      x,
      y: y + 27,
    })),
    { id: 'decay_name', kind: 'label', text: 'Decay', x: 135, y: 249 },
    { id: 'drone_name', kind: 'label', text: 'Drone', x: 90, y: 249 },
    ...jacks.flatMap(({ id, dir, text, x, y }): ModuleSpec['controls'] => [
      { id, kind: 'jack', dir, x, y },
      { id: `${id}_name`, kind: 'label', text, x, y: y + 25, plate: dir === 'out' },
    ]),
  ],
  nodes: [{ id: 'voice', type: 'macro' }],
  wires: [
    ['model', 'voice.model'],
    ['model', 'screen'],
    ['tune', 'voice.tune'],
    ['harmonics', 'voice.harmonics'],
    ['timbre', 'voice.timbre'],
    ['morph', 'voice.morph'],
    ['decay', 'voice.decay'],
    ['drone', 'voice.drone'],
    ['voct', 'voice.pitch'],
    ['trig', 'voice.trigger'],
    ['harmonics_cv', 'voice.harmonicsCv'],
    ['timbre_cv', 'voice.timbreCv'],
    ['morph_cv', 'voice.morphCv'],
    ['voice.out', 'out'],
    ['voice.aux', 'aux'],
  ],
});
