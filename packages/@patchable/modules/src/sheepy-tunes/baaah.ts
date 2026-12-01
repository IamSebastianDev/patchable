import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';
import { baaahCode } from './baaah-code.js';
import { baaahTriangleCode } from './baaah-triangle-code.js';
import { flock } from './flock.js';

const parts: PartTexts = {
  oct: ['Octave', "The footage, from 32' to 1/16', an octave to a step. 8' is a low C."],
  tune: ['Tune', 'Up to seven semitones either way.'],
  pwm: ['PWM', 'How wide the pulse of the square wave is.'],
  voct_1_in: ['V/Oct 1', 'Pitch from a sequencer or keyboard: each volt is an octave.'],
  voct_2_in: ['V/Oct 2', 'Added to the first, for a second source of pitch.'],
  fm_in: ['FM', 'Modulation of the pitch, an octave for each volt.'],
  h_sync_in: ['Sync', 'Each rising edge starts the wave over, for hard sync.'],
  pwm_in: ['PWM', 'Moves the pulse width from where the knob has it.'],
  tri_out: ['Triangle', 'A soft wave with a few overtones.'],
  sine_out: ['Sine', 'The smoothest wave, with no overtones.'],
  saw_out: ['Saw', 'A bright wave, good for filtering.'],
  square_out: ['Square', 'A hollow wave, whose width the PWM sets.'],
  even_out: ['Even', 'The fundamental with its even overtones, full but mellow.'],
};

/* Parts of one sort, so that the panel below reads as where each of them is. */
const felt = (id: string, text: string, x: number, y: number, size = 4) =>
  ({ id, kind: 'label', text, x, y, size, style: 'felt' }) as const;

const jack = (id: string, dir: 'in' | 'out', x: number, y: number) =>
  ({ id, kind: 'jack', dir, x, y }) as const;

const decal = <const Extra>(id: string, x: number, y: number, extra: Extra) =>
  ({ id, kind: 'decal', x, y, locked: true, color: 'chalk', ...extra }) as const;

const mug = (id: string, x: number, y: number, size: number) =>
  decal(id, x, y, { shape: 'mug', size });

const wave = (id: string, x: number, y: number, d: string) =>
  ({ id, kind: 'line', x, y, d, width: 0.8, color: 'chalk' }) as const;

/** A ring around every jack. */
const rings = [
  [20, 282],
  [100, 282],
  [100, 334],
  [60, 310],
  [20, 334],
  [23, 118.5],
  [28.5, 154],
  [61.5, 180],
  [97.5, 187.5],
  [90, 227],
].map(([x, y], index) => decal(`ring${index + 1}`, x!, y!, { shape: 'ring', size: 30 }));

/** The footage marks around the Octave knob, 30 degrees apart. */
const footage = (
  [
    ["32'", 29, 98],
    ["16'", 17.5, 78.5],
    ["8'", 17.5, 55.5],
    ["4'", 29, 36],
    ["2'", 48.5, 24.5],
    ["1'", 71.5, 24.5],
    ["1/2'", 91, 36],
    ["1/4'", 102.5, 55.5],
    ["1/8'", 102.5, 78.5],
    ["1/16'", 91, 98],
  ] as const
).map(([text, x, y], index) => felt(`foot${index + 1}`, text, x, y));

/** An oscillator with five waves, hard sync and a flock of odd sheep. */
export const baaah: ModuleSpec = withParts(parts)({
  name: 'BÄÄÄH',
  creator: 'Sheepy Tunes',
  description: 'Oscillator with sine, triangle, saw, square and even outputs, FM and hard sync.',
  label: '',
  category: 'Sources',
  tags: ['vco', 'oscillator'],
  hp: 8,
  color: 'coal',
  finish: 'moulded',
  controls: [
    // The artwork first, which the hardware stands on.
    ...rings,
    mug('gear', 60, 310, 74),
    decal('spoke1', 61.5, 307, { shape: 'bar', size: 95, height: 45, turn: 33.5 }),
    decal('spoke2', 60, 308, { shape: 'bar', size: 95, height: 45, turn: 147.5 }),
    mug('pwm_gear', 39.5, 227, 44),
    mug('tune_gear', 81, 133.5, 32),
    decal('burst', 61.5, 67, { shape: 'burst', size: 73, sticker: true }),
    decal('fm_path', 81, 185, { shape: 'circle', size: 43, height: 12, turn: 10 }),
    decal('voct_path', 25.5, 133.5, { shape: 'circle', size: 48, height: 12, turn: 80 }),
    decal('sync_path', 39.5, 167.5, { shape: 'circle', size: 48, height: 4, turn: 35 }),
    decal('pwm_path', 67, 227, { shape: 'bar', height: 22 }),
    ...flock,

    {
      kind: 'knob',
      id: 'oct',
      x: 60,
      y: 67,
      min: -2,
      max: 7,
      default: 0,
      size: 69,
      format: 'whole',
      color: 'graphite',
      cap: 'bone',
      style: 'skirted',
    },
    {
      kind: 'knob',
      id: 'tune',
      x: 81,
      y: 133.5,
      min: -7,
      max: 7,
      default: 0,
      size: 26,
      format: 'whole',
      color: 'chalk',
      cap: 'bone',
    },
    {
      kind: 'knob',
      id: 'pwm',
      x: 39.5,
      y: 227,
      min: 0,
      max: 1,
      default: 0.5,
      size: 37,
      cap: 'signal',
    },
    { kind: 'led', id: 'lamp', x: 23, y: 190, color: 'chalk' },

    jack('voct_2_in', 'in', 23, 118.5),
    jack('voct_1_in', 'in', 29, 154),
    jack('fm_in', 'in', 61.5, 180),
    jack('h_sync_in', 'in', 97.5, 187.5),
    jack('pwm_in', 'in', 90, 227),
    jack('tri_out', 'out', 20, 282),
    jack('sine_out', 'out', 100, 282),
    jack('even_out', 'out', 60, 310),
    jack('saw_out', 'out', 20, 334),
    jack('square_out', 'out', 100, 334),

    {
      kind: 'label',
      id: 'title',
      x: 60,
      y: 12.5,
      text: 'BÄÄÄH VCO',
      size: 9,
      color: 'graphite',
      style: 'marker',
    },
    felt('oct_name', 'Octave', 60, 112.5, 6),
    ...footage,
    felt('tune_name', 'TUNE', 81, 156.5),
    felt('tune_low', '-7', 67, 152),
    felt('tune_high', '+7', 94, 152),
    felt('voct_name', 'V/OCT', 29, 174, 5),
    felt('fm_name', 'FM', 60, 201.5, 5),
    felt('sync_name', 'Sync', 97.5, 208.5, 5),
    felt('pwm_name', 'PWM', 69, 240, 5),
    felt('even_name', 'Even', 60, 329.5, 5),
    wave('wave_tri', 20, 301, 'M -5.5 2 L -2.8 -2 L 0 2 L 2.8 -2 L 5.5 2'),
    wave('wave_sine', 100, 301, 'M -5.5 0 C -3.7 -3 -1.8 -3 0 0 C 1.8 3 3.7 3 5.5 0'),
    wave('wave_saw', 20, 353, 'M -5.5 2 L 0 -2 V 2 L 5.5 -2 V 2'),
    wave('wave_square', 100, 353, 'M -5.5 2 V -2 H 0 V 2 H 5.5 V -2'),
    {
      kind: 'label',
      id: 'maker',
      x: 60,
      y: 366,
      text: 'A Sheepy VCO',
      size: 7,
      color: 'signal',
      style: 'marker',
    },
  ],
  nodes: [
    { id: 'vco', type: 'firmware', code: baaahCode },
    // The vco has no fifth output, so the triangle is its sine straightened.
    { id: 'tri', type: 'firmware', code: baaahTriangleCode },
    // The lamp is dark at -1 V and full at +4 V. It shows how far a signal is
    // from zero, so the volts are lifted to stay above it.
    { id: 'lamp_scale', type: 'gain', params: { gain: 0.2 } },
    { id: 'lamp_lift', type: 'constantSource', params: { offset: 0.2 } },
  ],
  wires: [
    ['oct', 'vco.p1'],
    ['tune', 'vco.p2'],
    ['pwm', 'vco.p3'],
    ['voct_1_in', 'vco.in1'],
    ['voct_2_in', 'vco.in2'],
    ['fm_in', 'vco.in3'],
    ['h_sync_in', 'vco.in4'],
    ['pwm_in', 'vco.in5'],
    ['vco.out1', 'sine_out'],
    ['vco.out2', 'saw_out'],
    ['vco.out3', 'square_out'],
    ['vco.out4', 'even_out'],
    ['vco.out1', 'tri.in1'],
    ['tri.out1', 'tri_out'],
    ['voct_1_in', 'lamp_scale.in'],
    ['voct_2_in', 'lamp_scale.in'],
    ['lamp_scale.out', 'lamp'],
    ['lamp_lift.out', 'lamp'],
  ],
});
