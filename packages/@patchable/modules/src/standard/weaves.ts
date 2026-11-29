import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

/** The models of the voice, in the order the buttons walk through them. */
const models = ['analog', 'fold', 'fm', 'chord', 'table', 'additive', 'string', 'noise'] as const;

/*
 * Which model is picked: two buttons walk through them, the pick is kept with the
 * rack, and CV steps on from it. Run by the node that tells the voice and by both
 * that light the lamps, as the three see the same presses.
 */
const pick = `// @in1 Back
// @in2 On
// @in3 Model CV
return () => {
  if (rising(0, inputs[0])) keep.selected = ((keep.selected ?? 0) + 7) % 8;
  if (rising(1, inputs[1])) keep.selected = ((keep.selected ?? 0) + 1) % 8;

  const picked = (keep.selected ?? 0) + Math.round(inputs[2] * 8);
  const model = ((picked % 8) + 8) % 8;
`;

const pickCode = `// @out1 Model
${pick}  out[0] = model;
};
`;

/** Four lamps, of the models from `first` on. */
const lampCode = (
  first: number,
) => `${pick}  if (model >= ${first} && model < ${first + 4}) out[model - ${first}] = 1;
};
`;

const parts: PartTexts = {
  back: ['Model back', 'Picks the model before the lit one.'],
  next: ['Model on', 'Picks the model after the lit one.'],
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
    y: 129,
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
    y: 129,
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
    y: 187,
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
    y: 187,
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
  ['model_cv', 'in', 'model', 22, 288],
  ['timbre_cv', 'in', 'timbre', 56, 288],
  ['fm_cv', 'in', 'fm', 90, 288],
  ['morph_cv', 'in', 'morph', 124, 288],
  ['harmonics_cv', 'in', 'harm', 158, 288],
  ['trig', 'in', 'trig', 22, 348],
  ['voct', 'in', 'v/oct', 56, 348],
  ['out', 'out', 'out', 124, 348],
  ['aux', 'out', 'aux', 158, 348],
] as const;

/** Where each model's lamp and name sit: two columns of four. */
const placed = models.map((model, index) => ({
  model,
  x: index < 4 ? 30 : 108,
  y: 33 + (index % 4) * 13,
}));

/**
 * One voice, several instruments, after Plaits by Mutable Instruments: pick a
 * model and shape it. It drones until Drone is off, and then each trigger plays a
 * note of its own, with no envelope or VCA needed.
 */
export const weaves: ModuleSpec = withParts(parts)({
  name: 'Weaves',
  description: 'A macro oscillator with eight ways of making a sound.',
  label: '',
  category: 'Sources',
  hp: 12,
  color: 'chalk',
  finish: 'porcelain',
  controls: [
    strand('strand1', 129, 30, 1.4),
    strand('strand2', 129, -30, 1),
    strand('strand3', 187, 18, 1),
    strand('strand4', 187, -18, 1.4),
    {
      id: 'outputs',
      kind: 'decal',
      shape: 'square',
      x: 141,
      y: 343,
      size: 70,
      height: 46,
      rounding: 30,
      color: 'coal',
    },
    { ...label('title', 'weaves', 90, 15, 17), color: 'coal' },
    ...placed.flatMap(({ model, x, y }): ModuleSpec['controls'] => [
      { id: `${model}_lamp`, kind: 'led', x, y, size: 7, color: 'moss' },
      label(`${model}_name`, model, x + 29, y + 1, 8),
    ]),
    { id: 'back', kind: 'button', x: 34, y: 91 },
    { id: 'next', kind: 'button', x: 146, y: 91 },
    label('model_name', '‹ model ›', 90, 93, 8),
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
    label('decay_name', 'decay', 90, 196, 8),
    { id: 'drone', kind: 'button', shape: 'square', mode: 'toggle', default: true, x: 90, y: 214 },
    label('drone_name', 'drone', 90, 232, 8),
    ...amounts.flatMap(({ id, text, x }): ModuleSpec['controls'] => [
      { id, kind: 'knob', x, y: 245, size: 18, min: -1, max: 1, default: 0 },
      label(`${id}_name`, text, x, 261, 7),
    ]),
    ...jacks.flatMap(([id, dir, text, x, y]): ModuleSpec['controls'] => {
      const name = label(`${id}_name`, text, x, y === 288 ? 306 : 328, 8);

      return [{ id, kind: 'jack', dir, x, y }, dir === 'out' ? { ...name, color: 'chalk' } : name];
    }),
  ],
  // The pick is code, as are its lamps; each CV with an amount goes through a gain.
  nodes: [
    { id: 'picker', type: 'firmware', code: pickCode, x: 240, y: 20 },
    { id: 'lamps_a', type: 'firmware', code: lampCode(0), x: 240, y: 160 },
    { id: 'lamps_b', type: 'firmware', code: lampCode(4), x: 240, y: 300 },
    { id: 'timbre_in', type: 'gain', params: { gain: 0 }, x: 396, y: 120 },
    { id: 'fm_in', type: 'gain', params: { gain: 0 }, x: 396, y: 200 },
    { id: 'morph_in', type: 'gain', params: { gain: 0 }, x: 396, y: 280 },
    { id: 'voice', type: 'macro', x: 552, y: 20 },
  ],
  wires: [
    ...['picker', 'lamps_a', 'lamps_b'].flatMap((node): ModuleSpec['wires'] => [
      ['back', `${node}.in1`],
      ['next', `${node}.in2`],
      ['model_cv', `${node}.in3`],
    ]),
    ...models.map((model, index): ModuleSpec['wires'][number] => [
      `${index < 4 ? 'lamps_a' : 'lamps_b'}.out${(index % 4) + 1}`,
      `${model}_lamp`,
    ]),
    ['picker.out1', 'voice.modelCv'],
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
