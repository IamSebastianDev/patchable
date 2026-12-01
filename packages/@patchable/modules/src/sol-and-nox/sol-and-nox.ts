import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';
import { controlCode } from './control-code.js';
import { coreCode } from './core-code.js';

const parts: PartTexts = {
  pitch_a: [
    'Sol pitch',
    'With nothing at Sol V/Oct, six octaves from C1 in semitones. Otherwise an octave or so either side of it.',
  ],
  pitch_b: [
    'Nox pitch',
    'An octave or so either side of Sol, or of its own V/Oct. In sync, up to three octaves above.',
  ],
  width_a: [
    'Sol width',
    'Pulse width, silent at the very ends. In PWM and FM, how deep the LFO goes.',
  ],
  width_b: [
    'Nox width',
    'Pulse width, silent at the very ends. In PWM and FM, how deep the LFO goes.',
  ],
  lfo: ['LFO', 'In chorus and sync, how far the LFO moves Nox. In PWM and FM, how fast it runs.'],
  rate: ['Rate', 'How fast the LFO runs in chorus and sync, in Hz.'],
  tune_a: ['Sol fine', 'Fine tuning, a fifth of an octave either way.'],
  tune_b: ['Nox fine', 'Fine tuning, a fifth of an octave either way.'],
  centre_a: ['Sol centre', 'In PWM, the width the LFO moves around. In FM, the pulse width.'],
  centre_b: ['Nox centre', 'In PWM, the width the LFO moves around. In FM, the pulse width.'],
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
  ramp_a: ['Sol ramp', 'Sol’s ramp alone, at full level.'],
  pulse_a: ['Sol pulse', 'Sol’s pulse alone, at full level.'],
  sub_a: ['Sol sub', 'Sol’s sub alone, at full level.'],
  ramp_b: ['Nox ramp', 'Nox’s ramp alone, at full level.'],
  pulse_b: ['Nox pulse', 'Nox’s pulse alone, at full level.'],
  sub_b: ['Nox sub', 'Nox’s sub alone, at full level.'],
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
  readonly min?: number;
  readonly max?: number;
  readonly default?: number;
};

/*
 * A plain layout to play it by, until it has a panel of its own: Sol on the left,
 * Nox mirrored on the right, what they share in the middle.
 */
const knobs: readonly KnobPlace[] = [
  { id: 'pitch_a', text: 'Sol', x: 45, y: 66, size: 48 },
  { id: 'lfo', text: 'LFO', x: 130, y: 66 },
  { id: 'rate', text: 'Rate', x: 200, y: 66, max: 6, default: 0.2 },
  { id: 'pitch_b', text: 'Nox', x: 285, y: 66, size: 48 },
  { id: 'width_a', text: 'Width', x: 30, y: 128 },
  { id: 'centre_a', text: 'Centre', x: 75, y: 128 },
  { id: 'tune_a', text: 'Fine', x: 120, y: 128, min: -0.2, max: 0.2, default: 0 },
  { id: 'tune_b', text: 'Fine', x: 210, y: 128, min: -0.2, max: 0.2, default: 0 },
  { id: 'centre_b', text: 'Centre', x: 255, y: 128 },
  { id: 'width_b', text: 'Width', x: 300, y: 128 },
  { id: 'mix_a_ramp', text: 'Ramp', x: 30, y: 180 },
  { id: 'mix_a_pulse', text: 'Pulse', x: 75, y: 180, default: 0 },
  { id: 'mix_a_sub', text: 'Sub', x: 120, y: 180, default: 0 },
  { id: 'blend', text: 'Mix', x: 165, y: 180 },
  { id: 'mix_b_sub', text: 'Sub', x: 210, y: 180, default: 0 },
  { id: 'mix_b_pulse', text: 'Pulse', x: 255, y: 180, default: 0 },
  { id: 'mix_b_ramp', text: 'Ramp', x: 300, y: 180 },
];

const jacks = [
  { id: 'voct_a', text: 'V/Oct', dir: 'in', x: 30, y: 278 },
  { id: 'width_cv_a', text: 'Width', dir: 'in', x: 75, y: 278 },
  { id: 'out_a', text: 'Sol', dir: 'out', x: 120, y: 278 },
  { id: 'mix', text: 'Mix', dir: 'out', x: 165, y: 278 },
  { id: 'out_b', text: 'Nox', dir: 'out', x: 210, y: 278 },
  { id: 'width_cv_b', text: 'Width', dir: 'in', x: 255, y: 278 },
  { id: 'voct_b', text: 'V/Oct', dir: 'in', x: 300, y: 278 },
  { id: 'ramp_a', text: 'Ramp', dir: 'out', x: 30, y: 331 },
  { id: 'pulse_a', text: 'Pulse', dir: 'out', x: 75, y: 331 },
  { id: 'sub_a', text: 'Sub', dir: 'out', x: 120, y: 331 },
  { id: 'sub_b', text: 'Sub', dir: 'out', x: 210, y: 331 },
  { id: 'pulse_b', text: 'Pulse', dir: 'out', x: 255, y: 331 },
  { id: 'ramp_b', text: 'Ramp', dir: 'out', x: 300, y: 331 },
] as const;

const panel: Control[] = [
  { kind: 'label', id: 'title', text: 'Sol and Nox', x: 165, y: 16, size: 14 },
  ...knobs.flatMap(
    ({ id, text, x, y, size = 24, min = 0, max = 1, default: start = 0.5 }): Control[] => [
      { kind: 'knob', id, x, y, size, min, max, default: start },
      { kind: 'label', id: `${id}_name`, text, x, y: y + size / 2 + 10, size: 7 },
    ],
  ),
  { kind: 'button', id: 'mode', x: 165, y: 128, size: 20, shape: 'square' },
  { kind: 'label', id: 'mode_name', text: 'Mode', x: 165, y: 150, size: 7 },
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

/** The knobs that reach the brain as signals, as it has no values left for them. */
const signals = ['tune_a', 'tune_b', 'centre_a', 'centre_b'] as const;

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
    ...signals.map((id) => ({ id: `${id}_signal`, type: 'constantSource' })),
    { id: 'modes', type: 'chooser', params: { count: modes.length } },
    ...oscillators.flatMap((side) =>
      waves.map((wave) => ({ id: `level_${side}_${wave}`, type: 'gain', params: { gain: 0 } })),
    ),
    { id: 'fade', type: 'crossfade' },
  ],
  wires: [
    ['voct_a', 'brain.in1'],
    ['voct_b', 'brain.in2'],
    ['width_cv_a', 'brain.in3'],
    ['width_cv_b', 'brain.in4'],
    ...signals.flatMap((id, index): [string, string][] => [
      [id, `${id}_signal.offset`],
      [`${id}_signal.out`, `brain.in${index + 5}`],
    ]),
    ['pitch_a', 'brain.p1'],
    ['pitch_b', 'brain.p2'],
    ['width_a', 'brain.p3'],
    ['width_b', 'brain.p4'],
    ['lfo', 'brain.p5'],
    ['modes.out', 'brain.p6'],
    ['rate', 'brain.p7'],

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
        [`core_${side}.out${index + 1}`, `${wave}_${side}`],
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
