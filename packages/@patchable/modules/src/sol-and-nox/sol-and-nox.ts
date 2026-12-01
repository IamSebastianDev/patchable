import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';
import { controlCode } from './control-code.js';
import { coreCode } from './core-code.js';

const parts: PartTexts = {
  pitch_a: [
    'Sol pitch',
    'With nothing at Sol V/Oct, six octaves from C1 in semitones. Otherwise an octave or so either side of it. On the second layer, Sol’s fine tuning.',
  ],
  pitch_b: [
    'Nox pitch',
    'An octave or so either side of Sol, or of its own V/Oct. In sync, up to three octaves above. On the second layer, Nox’s fine tuning.',
  ],
  width_a: [
    'Sol width',
    'Pulse width, silent at the very ends. In PWM and FM, how deep the LFO goes. On the second layer, the width PWM moves around and FM holds.',
  ],
  width_b: [
    'Nox width',
    'Pulse width, silent at the very ends. In PWM and FM, how deep the LFO goes. On the second layer, the width PWM moves around and FM holds.',
  ],
  lfo: [
    'LFO',
    'In chorus and sync, how far the LFO moves Nox; on the second layer, how fast it runs. In PWM and FM, how fast it runs.',
  ],
  tweak: [
    'Layer',
    'Switches the pitch, width and LFO knobs between their first and second settings. A knob takes over once it moves.',
  ],
  mode: ['Mode', 'Steps through chorus, PWM, FM and hard sync.'],
  mix_a_ramp: ['Sol ramp level', 'How much ramp is in the Sol output.'],
  mix_a_pulse: ['Sol pulse level', 'How much pulse is in the Sol output.'],
  mix_a_sub: ['Sol sub level', 'How much of the square an octave down is in the Sol output.'],
  mix_b_ramp: ['Nox ramp level', 'How much ramp is in the Nox output.'],
  mix_b_pulse: ['Nox pulse level', 'How much pulse is in the Nox output.'],
  mix_b_sub: ['Nox sub level', 'How much of the square an octave down is in the Nox output.'],
  blend: ['Crossfade', 'From Sol alone to Nox alone at the Mix output.'],
  voct_a: ['Sol V/Oct', 'Each volt is an octave, with 0 at middle C.'],
  voct_b: ['Nox V/Oct', 'Nox on its own pitch. Empty, it hears Sol V/Oct.'],
  width_cv_a: ['Sol width CV', 'Added to Sol width, 1 being the whole of it.'],
  width_cv_b: ['Nox width CV', 'Added to Nox width, 1 being the whole of it.'],
  out_a: ['Sol', 'Sol’s ramp, pulse and sub at their levels.'],
  out_b: ['Nox', 'Nox’s ramp, pulse and sub at their levels.'],
  mix: ['Mix', 'Sol and Nox, as Crossfade has them.'],
};

const oscillators = ['a', 'b'] as const;
const waves = ['ramp', 'pulse', 'sub'] as const;
const modes = ['Chorus', 'PWM', 'FM', 'Sync'];

type KnobPlace = {
  readonly id: string;
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly size?: number;
  readonly default?: number;
};

/*
 * A plain layout to play it by, until it has a panel of its own: Sol on the left,
 * Nox mirrored on the right, what they share in the middle.
 */
const knobs: readonly KnobPlace[] = [
  { id: 'pitch_a', text: 'Sol', x: 45, y: 66, size: 48 },
  { id: 'lfo', text: 'LFO', x: 165, y: 66 },
  { id: 'pitch_b', text: 'Nox', x: 285, y: 66, size: 48 },
  { id: 'width_a', text: 'Width', x: 45, y: 128 },
  { id: 'width_b', text: 'Width', x: 285, y: 128 },
  { id: 'mix_a_ramp', text: 'Ramp', x: 30, y: 180 },
  { id: 'mix_a_pulse', text: 'Pulse', x: 75, y: 180, default: 0 },
  { id: 'mix_a_sub', text: 'Sub', x: 120, y: 180, default: 0 },
  { id: 'blend', text: 'Mix', x: 165, y: 180 },
  { id: 'mix_b_sub', text: 'Sub', x: 210, y: 180, default: 0 },
  { id: 'mix_b_pulse', text: 'Pulse', x: 255, y: 180, default: 0 },
  { id: 'mix_b_ramp', text: 'Ramp', x: 300, y: 180 },
];

const jacks = [
  { id: 'width_cv_a', text: 'Width', dir: 'in', x: 30, y: 278 },
  { id: 'width_cv_b', text: 'Width', dir: 'in', x: 300, y: 278 },
  { id: 'voct_a', text: 'V/Oct', dir: 'in', x: 30, y: 331 },
  { id: 'out_a', text: 'Sol', dir: 'out', x: 98, y: 331 },
  { id: 'mix', text: 'Mix', dir: 'out', x: 165, y: 331 },
  { id: 'out_b', text: 'Nox', dir: 'out', x: 232, y: 331 },
  { id: 'voct_b', text: 'V/Oct', dir: 'in', x: 300, y: 331 },
] as const;

const panel: Control[] = [
  { kind: 'label', id: 'title', text: 'Sol and Nox', x: 165, y: 16, size: 14 },
  ...knobs.flatMap(({ id, text, x, y, size = 24, default: start = 0.5 }): Control[] => [
    { kind: 'knob', id, x, y, size, min: 0, max: 1, default: start },
    { kind: 'label', id: `${id}_name`, text, x, y: y + size / 2 + 10, size: 7 },
  ]),
  { kind: 'button', id: 'mode', x: 145, y: 128, size: 20, shape: 'square' },
  { kind: 'label', id: 'mode_name', text: 'Mode', x: 145, y: 150, size: 7 },
  { kind: 'button', id: 'tweak', x: 185, y: 128, size: 20, shape: 'square' },
  { kind: 'label', id: 'tweak_name', text: 'Layer', x: 185, y: 150, size: 7 },
  { kind: 'led', id: 'layer_1', x: 178, y: 107, size: 8, color: 'moss', essential: true },
  { kind: 'led', id: 'layer_2', x: 192, y: 107, size: 8, color: 'signal', essential: true },
  ...modes.flatMap((text, index): Control[] => {
    const x = 105 + index * 40;

    return [
      { kind: 'led', id: `mode_${index + 1}`, x, y: 222, essential: true },
      { kind: 'label', id: `mode_${index + 1}_name`, text, x, y: 236, size: 7 },
    ];
  }),
  ...jacks.flatMap(({ id, text, dir, x, y }): Control[] => [
    { kind: 'jack', id, dir, x, y },
    { kind: 'label', id: `${id}_name`, text, x, y: y + 23, size: 7, plate: dir === 'out' },
  ]),
];

/** Two oscillators in the manner of the Juno, the second one leaning on the first. */
export const solAndNox: ModuleSpec = withParts(parts)({
  name: 'Sol and Nox',
  creator: 'Patchable',
  description:
    'Two Juno style oscillators with ramp, pulse and sub, chorus, PWM, FM and hard sync. Adapted from Castor & Pollux by Winterbloom.',
  category: 'Sources',
  tags: ['vco', 'oscillator', 'dco', 'juno', 'sync', 'castor', 'pollux'],
  hp: 22,
  color: 'graphite',
  controls: panel,
  nodes: [
    { id: 'brain', type: 'firmware', code: controlCode },
    { id: 'core_a', type: 'firmware', code: coreCode },
    { id: 'core_b', type: 'firmware', code: coreCode },
    { id: 'modes', type: 'chooser', params: { count: modes.length } },
    ...oscillators.flatMap((side) =>
      waves.map((wave) => ({ id: `level_${side}_${wave}`, type: 'gain', params: { gain: 0 } })),
    ),
    { id: 'layers', type: 'chooser', params: { count: 2 } },
    { id: 'fade', type: 'crossfade' },
  ],
  wires: [
    ['voct_a', 'brain.in1'],
    ['voct_b', 'brain.in2'],
    ['width_cv_a', 'brain.in3'],
    ['width_cv_b', 'brain.in4'],
    ['pitch_a', 'brain.p1'],
    ['pitch_b', 'brain.p2'],
    ['width_a', 'brain.p3'],
    ['width_b', 'brain.p4'],
    ['lfo', 'brain.p5'],
    ['modes.out', 'brain.p6'],
    ['tweak', 'layers.a'],
    ['layers.out', 'brain.p7'],
    ['layers.lamp1', 'layer_1'],
    ['layers.lamp2', 'layer_2'],

    ['mode', 'modes.a'],
    ...modes.map((_, index): [string, string] => [`modes.lamp${index + 1}`, `mode_${index + 1}`]),

    ['brain.out1', 'core_a.in1'],
    ['brain.out2', 'core_b.in1'],
    ['brain.out3', 'core_a.in2'],
    ['brain.out4', 'core_b.in2'],
    // Only Nox is ever synced, to the resets of Sol.
    ['core_a.out4', 'core_b.in3'],
    ['modes.out', 'core_b.p1'],

    ...oscillators.flatMap((side) =>
      waves.flatMap((wave, index): [string, string][] => [
        [`core_${side}.out${index + 1}`, `level_${side}_${wave}.in`],
        [`mix_${side}_${wave}`, `level_${side}_${wave}.gain`],
        [`level_${side}_${wave}.out`, `out_${side}`],
        [`level_${side}_${wave}.out`, `fade.${side}`],
      ]),
    ),
    ['blend', 'fade.mix'],
    ['fade.out', 'mix'],
  ],
});
