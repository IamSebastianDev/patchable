import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';
import { ripplesArt } from './ripples-art.js';

/*
 * Four one-pole stages in a row with the last fed back, as the cascade of an
 * analogue filter is, and the other responses mixed from what is between them.
 */
const code = `// @in1 In 1
// @in2 In 2
// @in3 FM
// @in4 V/Oct
// @in5 Reso CV
// @in6 Level CV
// @p1 Frequency
// @p2 Resonance
// @p3 In 1 gain
// @p4 FM amount
// @p5 Slope
// @out1 High pass
// @out2 Band pass
// @out3 Low pass

const rate = sampleRate * 2; // The filter runs twice per sample.
const s = [0, 0, 0, 0];
const y = [0, 0, 0, 0, 0];
let hertz;
let G = 0;

// One step of the cascade. The feedback is solved, not a sample late.
const step = (input, k) => {
  const rest = 1 - G;
  const held = rest * (G * G * G * s[0] + G * G * s[1] + G * s[2] + s[3]);
  const open = (input - k * held) / (1 + k * G * G * G * G);

  // The soft limit is what keeps self oscillation a sine.
  y[0] = 2 * Math.tanh(open / 2);
  for (let i = 0; i < 4; i += 1) {
    const v = (y[i] - s[i]) * G;
    y[i + 1] = v + s[i];
    s[i] = y[i + 1] + v;
  }
};

return () => {
  // Cutoff: the knob, 1 per octave, and FM of up to five octaves per unit.
  const octaves = inputs[3] + inputs[2] * p[3] * 5;
  const wanted = Math.min(20000, Math.max(10, p[0] * 2 ** octaves));
  if (wanted !== hertz) {
    hertz = wanted;
    const g = Math.tan((Math.PI * Math.min(hertz, rate * 0.45)) / rate);
    G = g / (1 + g);
  }

  // Oscillates from about three quarters of the way up.
  const resonance = Math.min(1.2, Math.max(0, p[1] + inputs[4]));
  const k = (resonance / 0.75) * 4;

  // In 1 is driven into a soft clip, In 2 stays clean. A little hiss gets it going.
  const driven = Math.tanh(inputs[0] * p[2]);
  const mixed = driven + inputs[1] + (Math.random() - 0.5) * 0.000002;
  // Resonance takes level away, of which some is given back.
  const input = mixed * (1 + k * 0.5);

  step(input, k);
  step(input, k);

  const steep = p[4] === 1;
  out[0] = y[0] - 2 * y[1] + y[2];
  out[1] = steep ? 4 * (y[2] - 2 * y[3] + y[4]) : 2 * (y[1] - y[2]);

  // Only the low pass goes through the amplifier, open unless Level is patched.
  const level = patched[5] ? Math.max(0, inputs[5]) : 1;
  const gain = level <= 1 ? level : Math.min(1.5, 1 + (level - 1) * 0.3);
  out[2] = (steep ? y[4] : y[2]) * gain;
};
`;

const parts: PartTexts = {
  frequency: ['Frequency', 'Where the filter turns, 20 Hz to 20 kHz.'],
  reso: ['Reso', 'Resonance. From about three quarters up the filter sings by itself.'],
  slope: ['Slope', 'Two poles or four, for the band pass and low pass.'],
  gain: ['In 1 gain', 'Up to five times In 1, into a soft clip.'],
  fm: ['FM amount', 'How far, and which way, the FM input moves the frequency.'],
  in1: ['In 1', 'Audio, through the gain and its soft clip.'],
  fm_cv: ['FM', 'Moves the frequency as much as the FM amount says.'],
  reso_cv: ['Reso CV', 'Adds to the resonance.'],
  in2: ['In 2', 'Audio, kept clean.'],
  voct: ['V/Oct', 'Moves the frequency an octave per unit.'],
  level: ['Level', 'Turns the low pass up and down. Open while nothing is patched.'],
  hp: ['High pass', 'What lies above the frequency.'],
  bp: ['Band pass', 'What lies around the frequency.'],
  lp: ['Low pass', 'What lies below the frequency, through the level amplifier.'],
};

/** A black skirt behind a knob, whose white top is the knob itself. */
const skirt = (id: string, x: number, y: number, size: number) =>
  ({ id, kind: 'decal', shape: 'circle', x, y, size, color: 'coal' }) as const;

const jack = (id: string, x: number, y: number, dir: 'in' | 'out' = 'in') =>
  ({ id, kind: 'jack', dir, x, y }) as const;

const label = (id: string, text: string, x: number, y: number) =>
  ({ id, kind: 'label', text, x, y, size: 8 }) as const;

/** After Ripples by Mutable Instruments: a resonant filter with a level amplifier. */
export const mkRipples: ModuleSpec = withParts(parts)({
  name: 'MK RIPPLES',
  description: 'A resonant filter after Ripples: high, band and low pass, with drive and level.',
  label: '',
  category: 'Filters',
  hp: 8,
  color: 'chalk',
  finish: 'machined',
  controls: [
    { id: 'art', kind: 'image', x: 60, y: 190, size: 380, source: ripplesArt },
    skirt('frequency_skirt', 39, 76, 52),
    skirt('reso_skirt', 90, 139, 42),
    {
      id: 'frequency',
      kind: 'knob',
      x: 39,
      y: 76,
      size: 34,
      min: 20,
      max: 20000,
      default: 1000,
      curve: 'exp',
      format: 'hz',
      cap: 'chalk',
    },
    {
      id: 'reso',
      kind: 'knob',
      x: 90,
      y: 139,
      size: 27,
      min: 0,
      max: 1,
      default: 0.2,
      format: 'percent',
      cap: 'chalk',
    },
    {
      id: 'slope',
      kind: 'switch',
      options: ['12dB', '24dB'],
      default: '24dB',
      x: 96,
      y: 76,
      cap: 'coal',
    },
    { id: 'gain', kind: 'knob', x: 24, y: 195, size: 19, min: 0, max: 5, default: 1, cap: 'coal' },
    { id: 'fm', kind: 'knob', x: 60, y: 195, size: 19, min: -1, max: 1, default: 0, cap: 'coal' },
    label('frequency_name', 'FREQUENCY', 40, 114),
    label('reso_name', 'RESO', 91, 171),
    label('less', '−', 47, 180),
    label('more', '+', 73, 180),
    { id: 'in1_light', kind: 'led', x: 9.5, y: 221, size: 6, color: 'mustard' },
    { id: 'in2_light', kind: 'led', x: 9.5, y: 265, size: 6, color: 'moss' },
    label('in1_name', 'IN 1', 27, 221),
    jack('in1', 24, 243),
    jack('fm_cv', 60, 243),
    jack('reso_cv', 96, 243),
    label('in2_name', 'IN 2', 27, 265),
    label('voct_name', 'V/OCT', 60, 265),
    label('level_name', 'LEVEL', 96, 265),
    jack('in2', 24, 286),
    jack('voct', 60, 286),
    jack('level', 96, 286),
    jack('hp', 24, 330, 'out'),
    jack('bp', 60, 330, 'out'),
    jack('lp', 96, 330, 'out'),
  ],
  nodes: [{ id: 'dsp', type: 'firmware', code }],
  wires: [
    ['frequency', 'dsp.p1'],
    ['reso', 'dsp.p2'],
    ['gain', 'dsp.p3'],
    ['fm', 'dsp.p4'],
    ['slope', 'dsp.p5'],
    ['in1', 'dsp.in1'],
    ['in2', 'dsp.in2'],
    ['fm_cv', 'dsp.in3'],
    ['voct', 'dsp.in4'],
    ['reso_cv', 'dsp.in5'],
    ['level', 'dsp.in6'],
    ['in1', 'in1_light'],
    ['in2', 'in2_light'],
    ['dsp.out1', 'hp'],
    ['dsp.out2', 'bp'],
    ['dsp.out3', 'lp'],
  ],
});
