import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { kirieHeader, kirieLabel, kirieMaker } from '../kirie-panel.js';
import { tsuruArt } from './tsuru-art.js';

const parts: PartTexts = {
  pitch: ['Pitch', 'The pitch of all four waves, in Hz.'],
  fine: ['Fine', 'Fine tuning, a semitone either way.'],
  fm: ['FM amount', 'How far FM moves the pitch, up to two octaves for each volt.'],
  voct: ['V/Oct', 'Pitch from a sequencer or keyboard: each volt is an octave.'],
  fm_in: ['FM', 'Modulation of the pitch, as far as the FM knob lets it.'],
  sine: ['Sine', 'The smoothest wave, with no overtones.'],
  tri: ['Triangle', 'A soft wave with a few overtones.'],
  saw: ['Saw', 'A bright wave, good for filtering.'],
  sqr: ['Square', 'A hollow, buzzing wave.'],
};

/** Each wave and the jack it leaves by. All are tuned and moved alike. */
const waves = [
  ['sine', 'sine'],
  ['triangle', 'tri'],
  ['sawtooth', 'saw'],
  ['square', 'sqr'],
] as const;

/** A shape of the picture. */
const ink = (id: keyof typeof tsuruArt, color: 'coal' | 'chalk' | 'vermilion') =>
  ({ kind: 'line', id, x: 0, y: 0, d: tsuruArt[id], width: 0, filled: true, color }) as const;

const picture: Control[] = [
  { kind: 'decal', id: 'sun', shape: 'circle', x: 65, y: 100, size: 95, color: 'vermilion' },
  ink('wings', 'chalk'),
  ink('primaries', 'coal'),
  ink('body', 'chalk'),
  ink('seams', 'vermilion'),
  ink('barbs', 'coal'),
  ink('tail', 'coal'),
  ink('neck', 'coal'),
  ink('crown', 'vermilion'),
  ink('reeds', 'coal'),
  ink('water', 'coal'),
];

const small = { kind: 'knob', y: 205, size: 27, cap: 'coal' } as const;
const dark = { size: 8, color: 'coal' } as const;
const pale = { size: 8, color: 'chalk' } as const;

/** A jack in the water and its name under it. */
const jack = (id: string, text: string, x: number, y: number, dir: 'in' | 'out'): Control[] => [
  { kind: 'jack', id, x, y, dir },
  kirieLabel({ id: `${id}_name`, x, y: y + 19, text, ...pale }),
];

/** A plain oscillator: a crane, singing. */
export const tsuru: ModuleSpec = withParts(parts)({
  id: 'Kirie:Tsuru',
  name: 'Tsuru',
  creator: 'Kirie',
  description: 'Plain oscillator with sine, triangle, saw and square, never quite still.',
  category: 'Sources',
  tags: ['vco', 'oscillator'],
  manual: `## Getting started

Patch one of the four waves to a gate or filter and on to your output. Set **Pitch** and **Fine**, or patch a sequencer or keyboard to **V/Oct**.

## Move it

Patch modulation to **FM** and turn up its amount. A slow LFO gives vibrato; a second Tsuru gives bells and growls. The pitch drifts very slightly by itself, so two of them never quite agree.`,
  hp: 8,
  color: 'chalk',
  finish: 'moulded',
  label: '',
  controls: [
    ...picture,
    ...kirieHeader({ name: 'Tsuru', type: 'VCO', widths: [67, 16], kana: 'つる', seal: '鶴' }),
    {
      kind: 'knob',
      id: 'pitch',
      x: 60,
      y: 168,
      size: 40,
      min: 20,
      max: 8000,
      default: 261.63,
      curve: 'exp',
      cap: 'coal',
    },
    kirieLabel({ id: 'pitch_name', x: 60, y: 197, text: 'Pitch', ...dark }),
    { ...small, id: 'fine', x: 22, min: -100, max: 100, default: 0 },
    { ...small, id: 'fm', x: 98, min: 0, max: 2400, default: 0 },
    kirieLabel({ id: 'fine_name', x: 22, y: 226, text: 'Fine', ...dark }),
    kirieLabel({ id: 'fm_name', x: 98, y: 226, text: 'FM', ...dark }),
    // One plate under the four waves.
    {
      kind: 'line',
      id: 'plate',
      x: 0,
      y: 0,
      d: 'M7 277H113V360H7Z',
      width: 0,
      filled: true,
      color: 'vermilion',
    },
    ...jack('voct', 'V/Oct', 30, 253, 'in'),
    ...jack('fm_in', 'FM', 90, 253, 'in'),
    ...jack('sine', 'Sine', 30, 293, 'out'),
    ...jack('tri', 'Tri', 90, 293, 'out'),
    ...jack('saw', 'Saw', 30, 333, 'out'),
    ...jack('sqr', 'Sqr', 90, 333, 'out'),
    kirieMaker,
  ],
  nodes: [
    ...waves.map(([type]) => ({ id: `${type}_wave`, type: 'oscillator', params: { type } })),
    // A volt is an octave, which is 1200 cents.
    { id: 'octaves', type: 'gain', params: { gain: 1200 } },
    { id: 'depth', type: 'gain', params: { gain: 0 } },
    // The pitch wanders by a few cents, as warm parts do.
    { id: 'wander', type: 'lfo', params: { frequency: 0.13 } },
    { id: 'drift', type: 'gain', params: { gain: 3 } },
  ],
  wires: [
    ['voct', 'octaves.in'],
    ['fm_in', 'depth.in'],
    ['fm', 'depth.gain'],
    ['wander.out', 'drift.in'],
    ...waves.flatMap(([type, out]): [string, string][] => [
      ['pitch', `${type}_wave.frequency`],
      ['fine', `${type}_wave.detune`],
      ['octaves.out', `${type}_wave.detune`],
      ['depth.out', `${type}_wave.detune`],
      ['drift.out', `${type}_wave.detune`],
      [`${type}_wave.out`, out],
    ]),
  ],
});
