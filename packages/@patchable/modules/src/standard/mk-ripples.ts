import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

/*
 * Four one-pole stages in a row with the last fed back, as the cascade of an
 * analogue filter is, and the other responses mixed from what is between them.
 */
const code = `// @in1 Res CV
// @in2 Freq CV
// @in3 FM
// @in4 In
// @in5 Gain CV
// @p1 Frequency
// @p2 Resonance
// @p3 FM amount
// @out1 BP2
// @out2 LP2
// @out3 LP4
// @out4 LP4 > VCA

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
  const octaves = inputs[1] + inputs[2] * p[2] * 5;
  const wanted = Math.min(20000, Math.max(10, p[0] * 2 ** octaves));
  if (wanted !== hertz) {
    hertz = wanted;
    const g = Math.tan((Math.PI * Math.min(hertz, rate * 0.45)) / rate);
    G = g / (1 + g);
  }

  // Oscillates from four fifths of the way up.
  const resonance = Math.min(1.2, Math.max(0, p[1] + inputs[0]));
  const k = (resonance / 0.8) * 4;

  // A little hiss gets it going. Resonance takes level away, some given back.
  const input = (inputs[3] + (Math.random() - 0.5) * 0.000002) * (1 + k * 0.5);

  step(input, k);
  step(input, k);

  out[0] = 2 * (y[1] - y[2]);
  out[1] = y[2];
  out[2] = y[4];

  // Shut with nothing on Gain CV, and gently limited above full.
  const level = Math.max(0, inputs[4]);
  out[3] = y[4] * (level <= 1 ? level : Math.min(1.5, 1 + (level - 1) * 0.3));
};
`;

const parts: PartTexts = {
  res: ['Res', 'Resonance. From about four fifths up the filter sings by itself.'],
  freq: ['Freq', 'Where the filter turns, 20 Hz to 20 kHz.'],
  fm: ['FM amount', 'How far, and which way, the FM input moves the frequency.'],
  res_cv: ['Res CV', 'Adds to the resonance.'],
  freq_cv: ['Freq CV', 'Moves the frequency an octave per unit.'],
  fm_cv: ['FM', 'Moves the frequency as much as the FM amount says.'],
  in: ['In', 'The audio to filter.'],
  gain_cv: ['Gain CV', 'Opens the amplifier of LP4 > VCA, which is shut without it.'],
  bp2: ['BP2', 'Two pole band pass.'],
  lp2: ['LP2', 'Two pole low pass.'],
  lp4: ['LP4', 'Four pole low pass.'],
  vca: ['LP4 > VCA', 'The four pole low pass through the amplifier.'],
};

/** A black skirt behind a knob, whose white top is the knob itself. */
const skirt = (id: string, x: number, y: number, size: number) =>
  ({ id, kind: 'decal', shape: 'circle', x, y, size, color: 'coal' }) as const;

const jack = (id: string, x: number, y: number, dir: 'in' | 'out' = 'in') =>
  ({ id, kind: 'jack', dir, x, y }) as const;

const label = (id: string, text: string, x: number, y: number) =>
  ({ id, kind: 'label', text, x, y, size: 7.5 }) as const;

/** A rectangle: the stripe, the lines and the block behind the outputs. */
const block = (id: string, x: number, y: number, size: number, height: number) =>
  ({ id, kind: 'decal', shape: 'square', x, y, size, height }) as const;

const disc = (id: string, x: number, y: number, size: number) =>
  ({ id, kind: 'decal', shape: 'circle', x, y, size }) as const;

/** A thin circle: a disc, and over it a smaller one in the panel's colour. */
const outline = (id: string, x: number, y: number, size: number): ModuleSpec['controls'] => [
  { ...disc(id, x, y, size), color: 'aluminium' },
  { ...disc(`${id}_inside`, x, y, size - 2), color: 'chalk' },
];

/** The panel's printing: all of it behind the knobs and jacks. */
const printing: ModuleSpec['controls'] = [
  // The curl behind the knobs, a nod to the drop of water on the original.
  ...outline('drop', 60, 165, 108),
  ...outline('drop_inner', 60, 165, 96),
  ...outline('curl', 93, 117, 32),
  ...outline('curl_inner', 95, 115, 18),
  // The mark and the name, over a stripe with diamonds in it.
  { ...block('mark', 32, 15, 11, 11), shape: 'frame', color: 'coal' },
  { id: 'mark_wave', kind: 'decal', shape: 'wave', x: 32, y: 15, size: 7, color: 'coal' },
  { id: 'title', kind: 'label', text: 'Ripples', x: 69, y: 15, size: 10 },
  { ...block('stripe', 60, 29, 120, 7), color: 'aluminium' },
  ...[12, 28, 44, 60, 76, 92, 108].map(
    (x) =>
      ({
        id: `gem${x}`,
        kind: 'decal',
        shape: 'diamond',
        x,
        y: 29,
        size: 5,
        color: 'chalk',
      }) as const,
  ),
  // From each knob down to its jack.
  { ...block('res_line', 25, 157.5, 1, 149), color: 'pewter' },
  { ...block('freq_line', 60.5, 192.5, 1, 79), color: 'pewter' },
  { ...block('fm_line', 95, 222, 1, 18), color: 'pewter' },
  // Which way the FM knob goes.
  { ...block('middle', 94.5, 167, 1, 8), color: 'graphite' },
  { ...disc('less', 80, 167, 8), color: 'coal' },
  { ...block('less_sign', 80, 167, 5, 1.2), color: 'chalk' },
  { ...disc('more', 109, 167, 8), color: 'coal' },
  { id: 'more_sign', kind: 'decal', shape: 'plus', x: 109, y: 167, size: 5.5, color: 'chalk' },
  // Behind the outputs, and the foot.
  { ...block('outputs', 78, 310.5, 70, 79), rounding: 10, color: 'pewter' },
  { ...block('foot', 60, 356, 110, 1.5), color: 'aluminium' },
  { id: 'maker', kind: 'label', text: 'MK Instruments', x: 60, y: 369, size: 7 },
];

/** The same on the grey block, in white. */
const pale = (id: string, text: string, x: number, y: number) =>
  ({ ...label(id, text, x, y), color: 'chalk' }) as const;

/** After the first Ripples by Mutable Instruments: a resonant filter with an amplifier. */
export const mkRipples: ModuleSpec = withParts(parts)({
  name: 'MK RIPPLES',
  description: 'A resonant filter after Ripples: band pass, low pass and an amplified low pass.',
  label: '',
  category: 'Filters',
  hp: 8,
  color: 'chalk',
  finish: 'machined',
  controls: [
    ...printing,
    skirt('res_skirt', 27, 61, 41),
    skirt('freq_skirt', 61, 126, 55),
    skirt('fm_skirt', 94.5, 191, 42),
    {
      id: 'res',
      kind: 'knob',
      x: 27,
      y: 61,
      size: 26,
      min: 0,
      max: 1,
      default: 0.2,
      format: 'percent',
      cap: 'signal',
    },
    {
      id: 'freq',
      kind: 'knob',
      x: 61,
      y: 126,
      size: 36,
      min: 20,
      max: 20000,
      default: 1000,
      curve: 'exp',
      format: 'hz',
      cap: 'chalk',
    },
    { id: 'fm', kind: 'knob', x: 94.5, y: 191, size: 26, min: -1, max: 1, default: 0, cap: 'teal' },
    { ...label('res_name', 'RES', 24, 238.5), plate: true, color: 'signal' },
    label('freq_name', 'FREQ', 60, 238.5),
    { ...label('fm_name', 'FM', 96, 238.5), plate: true, color: 'teal' },
    jack('res_cv', 24, 258),
    jack('freq_cv', 60, 258),
    jack('fm_cv', 96, 258),
    label('in_name', 'IN', 24, 278),
    pale('bp2_name', 'BP2', 60, 278),
    pale('lp2_name', 'LP2', 96, 278),
    jack('in', 24, 295),
    jack('bp2', 60, 295, 'out'),
    jack('lp2', 96, 295, 'out'),
    label('gain_name', 'GAIN', 24, 314),
    pale('lp4_name', 'LP4', 60, 314),
    pale('vca_name', 'LP4>VCA', 96, 314),
    jack('gain_cv', 24, 332),
    jack('lp4', 60, 332, 'out'),
    jack('vca', 96, 332, 'out'),
  ],
  nodes: [{ id: 'dsp', type: 'firmware', code }],
  wires: [
    ['freq', 'dsp.p1'],
    ['res', 'dsp.p2'],
    ['fm', 'dsp.p3'],
    ['res_cv', 'dsp.in1'],
    ['freq_cv', 'dsp.in2'],
    ['fm_cv', 'dsp.in3'],
    ['in', 'dsp.in4'],
    ['gain_cv', 'dsp.in5'],
    ['dsp.out1', 'bp2'],
    ['dsp.out2', 'lp2'],
    ['dsp.out3', 'lp4'],
    ['dsp.out4', 'vca'],
  ],
});
