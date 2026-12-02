import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { grundtonPanel } from '../grundton-panel.js';

/** How much faster the second wave goes. */
const RATIO = 1.3;

const parts: PartTexts = {
  rate: ['Rate', 'How fast the first wave goes, in Hz. The second is 1.3 times as fast.'],
  cv: ['Rate CV', 'Each 1 doubles the rate of both.'],
  slow: ['Out', 'A slow sine around zero, at the rate.'],
  fast: ['Out 1.3', 'A slow sine around zero, 1.3 times as fast.'],
};

const jack = { size: 7, color: 'chalk' } as const;

/** Two slow waves from one knob, drifting against each other. A lamp each. */
export const grundtonLfo: ModuleSpec = withParts(parts)({
  id: 'Grundton:LFO',
  name: 'LFO',
  manual: `## Getting started

Patch **Out** to a modulation input, such as a filter CV, and adjust **Rate**. Use **Out 1.3** for a related sine that moves a little faster.

Patch a voltage to **Rate CV** to change the speed of both waves.`,
  creator: 'Grundton',
  description: 'Two slow sines from one rate, the second 1.3 times as fast.',
  category: 'Modulation',
  tags: ['lfo', 'modulation'],
  hp: 4,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 4, title: 'LFO' }),
    {
      kind: 'knob',
      id: 'rate',
      x: 30,
      y: 105,
      size: 36,
      min: 0.01,
      max: 50,
      default: 1,
      curve: 'exp',
      cap: 'chalk',
    },
    { kind: 'label', id: 'rate_name', x: 30, y: 144, text: 'Rate' },
    { kind: 'jack', id: 'cv', x: 30, y: 190, dir: 'in' },
    { kind: 'label', id: 'cv_name', x: 30, y: 213, text: 'CV', ...jack },
    { kind: 'jack', id: 'slow', x: 30, y: 278, dir: 'out' },
    { kind: 'label', id: 'slow_name', x: 30, y: 301, text: 'x1', plate: true, ...jack },
    { kind: 'jack', id: 'fast', x: 30, y: 331, dir: 'out' },
    { kind: 'label', id: 'fast_name', x: 30, y: 354, text: 'x1.3', plate: true, ...jack },
  ],
  nodes: [
    { id: 'one', type: 'oscillator', params: { type: 'sine' } },
    // Detune is in cents, of which an octave has 1200.
    {
      id: 'other',
      type: 'oscillator',
      params: { type: 'sine', detune: 1200 * Math.log2(RATIO) },
    },
    { id: 'octaves', type: 'gain', params: { gain: 1200 } },
    // The lamps are shown the waves lifted above zero, to breathe once a turn.
    { id: 'half_one', type: 'gain', params: { gain: 0.5 } },
    { id: 'half_other', type: 'gain', params: { gain: 0.5 } },
    { id: 'lift', type: 'constantSource', params: { offset: 0.5 } },
  ],
  wires: [
    ['rate', 'one.frequency'],
    ['rate', 'other.frequency'],
    ['cv', 'octaves.in'],
    ['octaves.out', 'one.detune'],
    ['octaves.out', 'other.detune'],
    ['one.out', 'slow'],
    ['other.out', 'fast'],
    ['one.out', 'half_one.in'],
    ['half_one.out', 'lamp_left'],
    ['lift.out', 'lamp_left'],
    ['other.out', 'half_other.in'],
    ['half_other.out', 'lamp_right'],
    ['lift.out', 'lamp_right'],
  ],
});
