import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';
import { grundtonPanel } from './grundton-panel.js';

/*
 * A mouth: two resonances where a voice has them, which the cutoff moves from
 * one vowel to the next. With Talk down only the low pass is heard.
 */
const code = `// @in1 Low pass
// @in2 Dry
// @in3 Sweep
// @p1 Cutoff
// @p2 Talk
// @p3 Resonance
// @out1 Out

// The first two formants of each vowel, in Hz, from dark to bright.
const vowels = [
  ['OO', 300, 870],
  ['OH', 500, 900],
  ['AH', 800, 1200],
  ['EH', 500, 1900],
  ['EE', 300, 2300],
];

// A band pass that stays stable while its frequency moves, one at its peak.
const band = () => {
  let one = 0;
  let two = 0;
  return (input, hz, q) => {
    const g = Math.tan((Math.PI * hz) / sampleRate);
    const k = 1 / q;
    const a = 1 / (1 + g * (g + k));
    const rest = input - two;
    const first = a * one + g * a * rest;
    const second = two + g * a * one + g * g * a * rest;
    one = 2 * first - one;
    two = 2 * second - two;
    return k * first;
  };
};
const low = band();
const high = band();
let mouth;
let shown;

return () => {
  // Six octaves of cutoff, from 100 Hz up, cross all five vowels.
  const hz = p[0] * 2 ** (inputs[2] / 1200);
  const target = Math.min(1, Math.max(0, Math.log2(hz / 100) / 6)) * 4;
  // A jaw takes a moment to move.
  mouth ??= target;
  mouth += (target - mouth) * 0.002;

  const from = Math.min(3, Math.floor(mouth));
  const share = mouth - from;
  const between = (formant) =>
    vowels[from][formant] + (vowels[from + 1][formant] - vowels[from][formant]) * share;

  // More resonance makes for a clearer voice.
  const q = 4 + p[2] * 0.6;
  const voice = (low(inputs[1], between(1), q) + high(inputs[1], between(2), q) * 0.7) * 2;
  const talk = Math.min(1, Math.max(0, p[1]));

  // The screen only needs telling when what it says changes.
  const name = talk > 0.02 ? vowels[Math.round(mouth)][0] : 'LP';
  if (name !== shown) show((shown = name));

  return inputs[0] * (1 - talk) + voice * talk;
};
`;

const parts: PartTexts = {
  cutoff: ['Cutoff', 'What lies above is taken away. With Talk up, it moves the mouth.'],
  res: ['Resonance', 'Emphasises the cutoff, and makes the voice clearer.'],
  amount: ['CV amount', 'How far CV moves the cutoff, in cents.'],
  talk: ['Talk', 'From a plain low pass to a mouth saying OO, OH, AH, EH, EE.'],
  cv: ['CV', 'A voltage that sweeps the cutoff, such as an envelope or LFO.'],
  talk_cv: ['Talk CV', 'Added to Talk.'],
  in: ['In', 'The sound to filter.'],
  out: ['Out', 'The filtered sound.'],
};

const knob = { kind: 'knob', cap: 'chalk' } as const;
const name = { kind: 'label', y: 224 } as const;
const jack = { size: 7, color: 'chalk' } as const;

/** A resonant low pass that can be taught to talk. */
export const grundtonFilter: ModuleSpec = withParts(parts)({
  name: 'Grundton Filter',
  creator: 'Grundton',
  description: 'Resonant low-pass filter that can talk in vowels.',
  category: 'Filters',
  tags: ['vcf', 'filter', 'low pass', 'vowel', 'formant'],
  hp: 8,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 8, title: 'Filter' }),
    {
      ...knob,
      id: 'cutoff',
      x: 60,
      y: 105,
      size: 52,
      min: 20,
      max: 12000,
      default: 500,
      curve: 'exp',
    },
    { kind: 'label', id: 'cutoff_name', x: 60, y: 144, text: 'Cutoff' },
    { ...knob, id: 'res', x: 24, y: 190, size: 28, min: 0, max: 20, default: 10 },
    { ...knob, id: 'amount', x: 60, y: 190, size: 28, min: 0, max: 6000, default: 2400 },
    { ...knob, id: 'talk', x: 96, y: 190, size: 28, min: 0, max: 1, default: 0 },
    { ...name, id: 'res_name', x: 24, text: 'Res' },
    { ...name, id: 'amount_name', x: 60, text: 'CV' },
    { ...name, id: 'talk_name', x: 96, text: 'Talk' },
    { kind: 'jack', id: 'cv', x: 24, y: 278, dir: 'in' },
    { kind: 'jack', id: 'talk_cv', x: 60, y: 278, dir: 'in' },
    { kind: 'display', id: 'screen', x: 96, y: 278, size: 30, height: 20 },
    { kind: 'jack', id: 'in', x: 24, y: 331, dir: 'in' },
    { kind: 'jack', id: 'out', x: 96, y: 331, dir: 'out' },
    { kind: 'label', id: 'cv_name', x: 24, y: 301, text: 'CV', ...jack },
    { kind: 'label', id: 'talk_cv_name', x: 60, y: 301, text: 'Talk', ...jack },
    { kind: 'label', id: 'in_name', x: 24, y: 354, text: 'In', ...jack },
    { kind: 'label', id: 'out_name', x: 96, y: 354, text: 'Out', plate: true, ...jack },
  ],
  nodes: [
    { id: 'low', type: 'biquadFilter' },
    { id: 'sweep', type: 'gain', params: { gain: 0 } },
    { id: 'mouth', type: 'firmware', code },
  ],
  wires: [
    ['in', 'low.in'],
    ['cutoff', 'low.frequency'],
    ['res', 'low.Q'],
    ['cv', 'sweep.in'],
    ['amount', 'sweep.gain'],
    ['sweep.out', 'low.detune'],
    ['low.out', 'mouth.in1'],
    ['in', 'mouth.in2'],
    ['sweep.out', 'mouth.in3'],
    ['cutoff', 'mouth.p1'],
    ['talk', 'mouth.p2'],
    ['talk_cv', 'mouth.p2'],
    ['res', 'mouth.p3'],
    ['mouth.view', 'screen'],
    ['mouth.out1', 'out'],
    ['cv', 'lamp_left'],
    ['talk_cv', 'lamp_left'],
    ['cv', 'lamp_right'],
    ['talk_cv', 'lamp_right'],
  ],
});
