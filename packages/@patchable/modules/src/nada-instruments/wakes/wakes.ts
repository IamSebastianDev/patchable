import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';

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

const jack = (id: string, x: number, y: number, dir: 'in' | 'out' = 'in') =>
  ({ id, kind: 'jack', dir, x, y }) as const;

const label = (id: string, text: string, x: number, y: number, size = 9) =>
  ({ id, kind: 'label', text, x, y, size }) as const;

/** The same on the dark plate, in the panel's white. */
const pale = (id: string, text: string, x: number, y: number) =>
  ({ ...label(id, text, x, y), color: 'chalk' }) as const;

const line = (id: string, x: number, y: number, d: string, width = 1.2) =>
  ({ id, kind: 'line', dotted: true, x, y, d, width }) as const;

/**
 * The panel's printing, all of it behind the knobs and jacks: a wake spreading
 * from the frequency knob, and a thread from each knob down to its jack.
 */
const printing: ModuleSpec['controls'] = [
  ...[
    [34, 1.6],
    [42, 1.2],
    [50, 0.9],
  ].map(([reach = 0, width = 1]) =>
    line(
      `wake${reach}`,
      60,
      86,
      `M ${-reach} ${reach * 0.75} C ${-reach * 0.55} ${reach * 0.35} ${-reach * 0.5} ${-reach * 0.85} 0 ${-reach * 0.85} C ${reach * 0.5} ${-reach * 0.85} ${reach * 0.55} ${reach * 0.35} ${reach} ${reach * 0.75}`,
      width,
    ),
  ),
  line('res_thread', 28, 190, 'M 0 0 C 0 16 -5 22 -4 40'),
  line('freq_thread', 60, 130, 'M 0 0 C -7 30 7 70 0 100'),
  line('fm_thread', 92, 190, 'M 0 0 C 0 16 5 22 4 40'),
  // Behind the outputs.
  {
    id: 'outputs',
    kind: 'decal',
    shape: 'square',
    x: 81,
    y: 314,
    size: 68,
    height: 96,
    rounding: 22,
    color: 'coal',
  },
  { ...label('maker', 'Nada Instruments', 60, 372, 9), style: 'deco' },
];

/** After the first Ripples by Mutable Instruments: a resonant filter with an amplifier. */
export const wakes: ModuleSpec = withParts(parts)({
  id: 'Nada Instruments:Wakes',
  name: 'Wakes',
  manual: `## Getting started

Patch a sound to **In** and take **BP2**, **LP2**, or **LP4** to an output. Adjust **Freq** and **Res** to shape the sound.

Patch modulation to the CV inputs to animate the filter. **LP4 > VCA** passes the four-pole output through an amplifier; patch a signal to **Gain CV** to open it.`,
  creator: 'Nada Instruments',
  description: 'A resonant filter: band pass, low pass and an amplified low pass.',
  label: '',
  category: 'Filters',
  tags: ['vcf', 'filter', 'low pass', 'band pass'],
  hp: 8,
  color: 'chalk',
  finish: 'porcelain',
  controls: [
    ...printing,
    // Across the whole panel, half a space in from each side: beside another, one line.
    { id: 'rule', kind: 'line', dotted: true, x: 1.5, y: 20, d: 'M 0 0 L 117 0', width: 1.4 },
    { id: 'mark', kind: 'decal', shape: 'paisley', x: 28, y: 10, size: 12, turn: -12 },
    // The name stands as tall as the paisley, and what it is sits on the same line.
    { ...label('title', 'wakes', 55, 10, 15), style: 'deco' },
    { ...label('kind', 'filter', 88, 12, 9), style: 'deco' },
    {
      id: 'freq',
      kind: 'knob',
      cap: 'signal',
      x: 60,
      y: 86,
      size: 46,
      min: 20,
      max: 20000,
      default: 1000,
      curve: 'exp',
      format: 'hz',
    },
    label('freq_name', 'freq', 60, 122),
    {
      id: 'res',
      kind: 'knob',
      cap: 'teal',
      x: 28,
      y: 160,
      size: 28,
      min: 0,
      max: 1,
      default: 0.2,
      format: 'percent',
    },
    {
      id: 'fm',
      kind: 'knob',
      cap: 'mustard',
      x: 92,
      y: 160,
      size: 28,
      min: -1,
      max: 1,
      default: 0,
    },
    label('res_name', 'res', 28, 185),
    label('fm_name', '– fm +', 92, 185),
    jack('res_cv', 24, 238),
    jack('freq_cv', 60, 238),
    jack('fm_cv', 96, 238),
    label('res_cv_name', 'res', 24, 255, 8),
    label('freq_cv_name', 'freq', 60, 255, 8),
    label('fm_cv_name', 'fm', 96, 255, 8),
    label('in_name', 'in', 24, 279),
    jack('in', 24, 297),
    label('gain_name', 'gain', 24, 321),
    jack('gain_cv', 24, 339),
    pale('bp2_name', 'bp2', 66, 279),
    pale('lp2_name', 'lp2', 98, 279),
    jack('bp2', 66, 297, 'out'),
    jack('lp2', 98, 297, 'out'),
    pale('lp4_name', 'lp4', 66, 321),
    pale('vca_name', 'vca', 98, 321),
    jack('lp4', 66, 339, 'out'),
    jack('vca', 98, 339, 'out'),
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
