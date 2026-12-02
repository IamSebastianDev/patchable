import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { controlCode } from './control-code.js';
import { coreCode } from './core-code.js';
import { lightsCode } from './lights-code.js';
import { panel } from './panel.js';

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
const modes = ['chorus', 'pwm', 'fm', 'sync'];

/** Two oscillators in the manner of the Juno, the second one leaning on the first. */
export const solAndNox: ModuleSpec = withParts(parts)({
  id: 'Solstice:Sol and Nox',
  name: 'Sol and Nox',
  manual: `## Getting started

Patch **Mix** to an output and raise the ramp, pulse, or sub levels for Sol and Nox. Use **Crossfade** to blend them and patch pitch to **Sol V/Oct**.

Press **Mode** to explore chorus, PWM, FM, and sync. **Layer** reveals the second settings for pitch, width, and LFO; a knob takes over when moved.`,
  creator: 'Solstice',
  description:
    'Two Juno style oscillators with ramp, pulse and sub, chorus, PWM, FM and hard sync. Adapted from Castor & Pollux by Winterbloom.',
  category: 'Sources',
  tags: ['vco', 'oscillator', 'dco', 'juno', 'sync', 'castor', 'pollux'],
  hp: 16,
  color: 'coal',
  finish: 'moulded',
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
    { id: 'lights', type: 'firmware', code: lightsCode },
    // The breath turned upside down, for the stars that breathe against it.
    { id: 'against', type: 'gain', params: { gain: -1 } },
    { id: 'dusk', type: 'constantSource', params: { offset: 0.9 } },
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

    // Each mode lights a shape of its own behind the panel.
    ...modes.map((mode, index): [string, string] => [`modes.lamp${index + 1}`, `decal_${mode}`]),

    // And the sky behind it all moves with what is played.
    ['core_a.out1', 'lights.in1'],
    ['core_b.out1', 'lights.in2'],
    ['brain.out2', 'lights.in3'],
    ['brain.out4', 'lights.in4'],
    ['brain.out1', 'lights.in5'],
    ['lights.out1', 'sky_beat'],
    ['lights.out2', 'sky_wobble'],
    ['lights.out3', 'sky_note'],

    // Every other small star breathes in while the rest breathe out.
    ['lights.out4', 'against.in'],
    ...Array.from({ length: 10 }, (_, index): [string, string][] =>
      index % 2
        ? [
            ['against.out', `glow_${index + 1}`],
            ['dusk.out', `glow_${index + 1}`],
          ]
        : [['lights.out4', `glow_${index + 1}`]],
    ).flat(),
  ],
});
