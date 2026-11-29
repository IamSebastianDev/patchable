import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  shape: ['Shape', 'The form of the slow wave.'],
  rate: ['Rate', 'How fast it goes, in Hz.'],
  level: ['Level', 'How far it swings.'],
  rate_cv: ['Rate CV', 'Each 1 doubles the rate.'],
  bi: ['Bipolar', 'The wave, both ways around zero.'],
  uni: ['Unipolar', 'The wave from zero upward.'],
};

/**
 * A slow wave in four shapes, both ways around zero and from zero up. Each volt
 * at Rate CV doubles its rate.
 */
export const mkLfo: ModuleSpec = withParts(parts)({
  name: 'MK LFO',
  creator: 'Make Krach',
  description: 'Low-frequency oscillator with four shapes and bipolar and unipolar outputs.',
  label: 'MK LFO',
  category: 'Modulation',
  tags: ['lfo', 'modulation'],
  hp: 8,
  color: 'teal',
  controls: [
    { id: 'screen', kind: 'display', x: 60, y: 60, size: 64 },
    {
      id: 'shape',
      kind: 'switch',
      appearance: 'rotary',
      style: 'pointer',
      options: ['sine', 'triangle', 'square', 'sawtooth'],
      labels: ['Sine', 'Tri', 'Square', 'Saw'],
      default: 'sine',
      x: 60,
      y: 104,
    },
    {
      id: 'rate',
      kind: 'knob',
      x: 32,
      y: 178,
      min: 0.01,
      max: 50,
      default: 1,
      size: 36,
      curve: 'exp',
    },
    { id: 'level', kind: 'knob', x: 88, y: 178, min: 0, max: 1, default: 1, size: 36 },
    { id: 'rate_name', kind: 'label', text: 'Rate', x: 32, y: 212 },
    { id: 'level_name', kind: 'label', text: 'Level', x: 88, y: 212 },
    { id: 'lamp', kind: 'led', x: 60, y: 236 },
    { id: 'rate_cv', kind: 'jack', dir: 'in', x: 60, y: 272 },
    { id: 'rate_cv_name', kind: 'label', text: 'Rate CV', x: 60, y: 299 },
    { id: 'bi', kind: 'jack', dir: 'out', x: 32, y: 328 },
    { id: 'uni', kind: 'jack', dir: 'out', x: 88, y: 328 },
    { id: 'bi_name', kind: 'label', text: '+ / -', x: 32, y: 355, plate: true },
    { id: 'uni_name', kind: 'label', text: '0 / +', x: 88, y: 355, plate: true },
  ],
  nodes: [
    { id: 'wave', type: 'oscillator', params: { type: 'sine' } },
    { id: 'octaves', type: 'gain', params: { gain: 1200 } },
    { id: 'swing', type: 'gain', params: { gain: 0 } },
    { id: 'half', type: 'gain', params: { gain: 0.5 } },
    { id: 'one', type: 'constantSource', params: { offset: 1 } },
    { id: 'lift', type: 'gain', params: { gain: 0 } },
  ],
  wires: [
    ['shape', 'wave.type'],
    ['shape', 'screen'],
    ['rate', 'wave.frequency'],
    ['rate_cv', 'octaves.in'],
    ['octaves.out', 'wave.detune'],
    ['wave.out', 'swing.in'],
    ['level', 'swing.gain'],
    ['swing.out', 'bi'],
    ['wave.out', 'half.in'],
    ['one.out', 'half.in'],
    ['half.out', 'lift.in'],
    ['level', 'lift.gain'],
    ['lift.out', 'uni'],
    ['lift.out', 'lamp'],
  ],
});
