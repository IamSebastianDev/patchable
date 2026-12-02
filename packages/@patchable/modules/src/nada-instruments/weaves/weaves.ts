import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';

/** The models of the voice: the pitched ones, then those of noise and percussion. */
const pitched = ['analog', 'fold', 'fm', 'grain', 'additive', 'table', 'chord', 'speech'] as const;
const noisy = ['swarm', 'noise', 'particle', 'string', 'modal', 'kick', 'snare', 'hat'] as const;

const parts: PartTexts = {
  pitched: ['Pitched models', 'Steps through the pitched models, lit green.'],
  noisy: ['Noise models', 'Steps through noise and percussion, lit red.'],
  tune: ['Tune', 'The note, in semitones from C3.'],
  harmonics: [
    'Harmonics',
    'Shapes the sound, as each model has it: detune, ratio, chord, bank, spread, tone against noise.',
  ],
  timbre: [
    'Timbre',
    'The main tone of each model: width, depth, formant, wave, brightness, how many.',
  ],
  morph: ['Morph', 'The other: shape, feedback, vowel, steps, how long it rings or lasts.'],
  decay: ['Decay', 'Seconds a struck note takes to die away.'],
  drone: ['Drone', 'On, it sounds without end; off, it waits to be struck.'],
  timbre_amount: ['Timbre amount', 'How far, and which way, Timbre CV moves Timbre.'],
  fm_amount: ['FM amount', 'How far, and which way, FM moves the pitch.'],
  morph_amount: ['Morph amount', 'How far, and which way, Morph CV moves Morph.'],
  model_cv: ['Model CV', 'Steps on from the picked model, eight models per unit.'],
  fm_cv: ['FM', 'Moves the pitch as much as the FM amount says.'],
  voct: ['V/Oct', 'The pitch, 1 per octave, added to Tune.'],
  trig: ['Trig', 'Plays a note while Drone is off.'],
  harmonics_cv: ['Harmonics CV', 'Added to Harmonics.'],
  timbre_cv: ['Timbre CV', 'Added to Timbre, as much as its amount says.'],
  morph_cv: ['Morph CV', 'Added to Morph, as much as its amount says.'],
  out: ['Out', 'The sound.'],
  aux: ['Aux', 'A second take on the same sound, different for each model.'],
};

const label = (id: string, text: string, x: number, y: number, size = 9) =>
  ({ id, kind: 'label', text, x, y, size }) as const;

/** A dotted strand across the panel, swinging `reach` above and below its place. */
const strand = (id: string, y: number, reach: number, width: number) =>
  ({
    id,
    kind: 'line',
    dotted: true,
    x: 6,
    y,
    d: `M 0 0 C 14 ${-reach} 28 ${-reach} 42 0 S 70 ${reach} 84 0 S 112 ${-reach} 126 0 S 154 ${reach} 168 0`,
    width,
  }) as const;

const knobs = [
  {
    id: 'tune',
    text: 'pitch',
    x: 46,
    y: 130,
    size: 42,
    cap: 'signal',
    min: -36,
    max: 36,
    default: 0,
  },
  {
    id: 'harmonics',
    text: 'harmonics',
    x: 134,
    y: 130,
    size: 42,
    cap: 'teal',
    min: 0,
    max: 1,
    default: 0.5,
  },
  {
    id: 'timbre',
    text: 'timbre',
    x: 36,
    y: 186,
    size: 30,
    cap: 'mustard',
    min: 0,
    max: 1,
    default: 0.5,
  },
  {
    id: 'morph',
    text: 'morph',
    x: 144,
    y: 186,
    size: 30,
    cap: 'mustard',
    min: 0,
    max: 1,
    default: 0.5,
  },
] as const;

/** How much of a CV gets through, and which way. */
const amounts = [
  { id: 'timbre_amount', text: 'timbre', x: 36 },
  { id: 'fm_amount', text: 'fm', x: 90 },
  { id: 'morph_amount', text: 'morph', x: 144 },
];

const jacks = [
  ['model_cv', 'in', 'model', 22, 280],
  ['timbre_cv', 'in', 'timbre', 56, 280],
  ['fm_cv', 'in', 'fm', 90, 280],
  ['morph_cv', 'in', 'morph', 124, 280],
  ['harmonics_cv', 'in', 'harm', 158, 280],
  ['trig', 'in', 'trig', 22, 340],
  ['voct', 'in', 'v/oct', 56, 340],
  ['out', 'out', 'out', 124, 340],
  ['aux', 'out', 'aux', 158, 340],
] as const;

/** The lamps stand in a column, each between the two models it can mean. */
const rows = pitched.map((model, index) => ({ model, other: noisy[index]!, y: 30 + index * 10 }));

/**
 * One voice, several instruments, after Plaits by Mutable Instruments: pick a
 * model and shape it. It drones until Drone is off, and then each trigger plays a
 * note of its own, with no envelope or VCA needed.
 */
export const weaves: ModuleSpec = withParts(parts)({
  id: 'Nada Instruments:Weaves',
  name: 'Weaves',
  manual: `## Getting started

Patch **Out** or **Aux** to an output. With **Drone** on, choose a pitched or noise model and turn **Harmonics**, **Timbre**, and **Morph** to explore it.

Turn Drone off and send a pulse to **Trig** for struck sounds. Patch pitch to **V/Oct** and use the CV inputs and their amount knobs for movement.`,
  creator: 'Nada Instruments',
  description: 'A macro oscillator with sixteen ways of making a sound.',
  label: '',
  category: 'Sources',
  tags: ['vco', 'oscillator', 'macro', 'drum', 'noise'],
  hp: 12,
  color: 'chalk',
  finish: 'porcelain',
  controls: [
    strand('strand1', 130, 30, 1.4),
    strand('strand2', 130, -30, 1),
    strand('strand3', 186, 18, 1),
    strand('strand4', 186, -18, 1.4),
    {
      id: 'outputs',
      kind: 'decal',
      shape: 'square',
      x: 141,
      y: 332,
      size: 70,
      height: 52,
      rounding: 30,
      color: 'coal',
    },
    // Across the whole panel, half a space in from each side: beside another, one line.
    { id: 'rule', kind: 'line', dotted: true, x: 1.5, y: 20, d: 'M 0 0 L 177 0', width: 1.4 },
    { id: 'mark', kind: 'decal', shape: 'paisley', x: 42, y: 10, size: 12, turn: -12 },
    // The name stands as tall as the paisley, and what it is sits on the same line.
    { ...label('title', 'weaves', 76, 10, 15), style: 'deco' },
    { ...label('kind', 'oscillator', 123, 12, 9), style: 'deco' },
    { ...label('maker', 'Nada Instruments', 90, 372, 9), style: 'deco' },
    ...rows.flatMap(({ model, other, y }, index): ModuleSpec['controls'] => [
      {
        id: `lamp${index + 1}`,
        kind: 'led',
        essential: true,
        behaviour: 'bipolar',
        x: 90,
        y,
        size: 7,
        color: 'moss',
        negative: 'signal',
      },
      { ...label(`${model}_name`, model, 63, y + 1, 8), color: 'moss' },
      { ...label(`${other}_name`, other, 117, y + 1, 8), color: 'signal' },
    ]),
    { id: 'pitched', kind: 'button', size: 24, x: 24, y: 65 },
    { id: 'noisy', kind: 'button', size: 24, x: 156, y: 65 },
    ...knobs.flatMap(({ text, ...knob }): ModuleSpec['controls'] => [
      { ...knob, kind: 'knob' },
      label(`${knob.id}_name`, text, knob.x, knob.y + knob.size / 2 + 12),
    ]),
    {
      id: 'decay',
      kind: 'knob',
      x: 90,
      y: 174,
      size: 24,
      min: 0.02,
      max: 4,
      default: 0.5,
      curve: 'exp',
      format: 'time',
    },
    label('decay_name', 'decay', 90, 195, 8),
    { id: 'drone', kind: 'button', shape: 'square', mode: 'toggle', default: true, x: 90, y: 212 },
    label('drone_name', 'drone', 90, 230, 8),
    ...amounts.flatMap(({ id, text, x }): ModuleSpec['controls'] => [
      { id, kind: 'knob', x, y: 244, size: 18, min: -1, max: 1, default: 0 },
      label(`${id}_name`, text, x, 260, 7),
    ]),
    ...jacks.flatMap(([id, dir, text, x, y]): ModuleSpec['controls'] => {
      const name = label(`${id}_name`, text, x, y === 280 ? 298 : 320, 8);

      return [{ id, kind: 'jack', dir, x, y }, dir === 'out' ? { ...name, color: 'chalk' } : name];
    }),
  ],
  // A chooser picks the model and lights it; each CV with an amount goes through a gain.
  nodes: [
    { id: 'picker', type: 'chooser', params: { count: 8, banks: 2 }, x: 240, y: 20 },
    { id: 'timbre_in', type: 'gain', params: { gain: 0 }, x: 396, y: 120 },
    { id: 'fm_in', type: 'gain', params: { gain: 0 }, x: 396, y: 200 },
    { id: 'morph_in', type: 'gain', params: { gain: 0 }, x: 396, y: 280 },
    { id: 'voice', type: 'macro', x: 552, y: 20 },
  ],
  wires: [
    ['pitched', 'picker.a'],
    ['noisy', 'picker.b'],
    ['model_cv', 'picker.cv'],
    ...rows.map((_, index): ModuleSpec['wires'][number] => [
      `picker.lamp${index + 1}`,
      `lamp${index + 1}`,
    ]),
    ['picker.out', 'voice.modelCv'],
    ['tune', 'voice.tune'],
    ['harmonics', 'voice.harmonics'],
    ['timbre', 'voice.timbre'],
    ['morph', 'voice.morph'],
    ['decay', 'voice.decay'],
    ['drone', 'voice.drone'],
    ['voct', 'voice.pitch'],
    ['trig', 'voice.trigger'],
    ['harmonics_cv', 'voice.harmonicsCv'],
    ['timbre_cv', 'timbre_in.in'],
    ['timbre_amount', 'timbre_in.gain'],
    ['timbre_in.out', 'voice.timbreCv'],
    ['fm_cv', 'fm_in.in'],
    ['fm_amount', 'fm_in.gain'],
    ['fm_in.out', 'voice.pitch'],
    ['morph_cv', 'morph_in.in'],
    ['morph_amount', 'morph_in.gain'],
    ['morph_in.out', 'voice.morphCv'],
    ['voice.out', 'out'],
    ['voice.aux', 'aux'],
  ],
});
