import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';
import { grundtonPanel } from './grundton-panel.js';

/** What each repeat keeps: it loses what lies above this, in Hz. */
const TONE = 3500;

const parts: PartTexts = {
  time: ['Time', 'The time between echoes.'],
  feedback: ['Repeat', 'How much of each echo goes round again.'],
  mix: ['Mix', 'From only the dry signal to only the echoes.'],
  in: ['In', 'The sound to echo.'],
  out: ['Out', 'The sound with its echoes.'],
};

const knob = { kind: 'knob', cap: 'chalk' } as const;
const share = { ...knob, y: 185, size: 32, min: 0, format: 'percent' } as const;
// Small enough that the longer of the two keeps off the edge.
const name = { kind: 'label', y: 224, size: 8 } as const;
const jack = { size: 7, color: 'chalk' } as const;

/**
 * Echoes, each a little duller than the last: what comes out of the delay goes
 * round again. Its overtones are lit by what comes out.
 */
export const grundtonDelay: ModuleSpec = withParts(parts)({
  name: 'Grundton Delay',
  creator: 'Grundton',
  description: 'Echoes: how far apart, how many, and how loud.',
  category: 'Effects',
  tags: ['delay', 'echo'],
  hp: 6,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 6, title: 'Delay' }),
    {
      ...knob,
      id: 'time',
      x: 45,
      y: 105,
      min: 0.01,
      max: 2,
      default: 0.35,
      curve: 'exp',
      format: 'time',
    },
    { kind: 'label', id: 'time_name', x: 45, y: 144, text: 'Time' },
    { ...share, id: 'feedback', x: 22.5, max: 0.95, default: 0.4 },
    { ...share, id: 'mix', x: 67.5, max: 1, default: 0.4 },
    { ...name, id: 'feedback_name', x: 22.5, text: 'Repeat' },
    { ...name, id: 'mix_name', x: 67.5, text: 'Mix' },
    { kind: 'jack', id: 'in', x: 22.5, y: 331, dir: 'in' },
    { kind: 'jack', id: 'out', x: 67.5, y: 331, dir: 'out' },
    { kind: 'label', id: 'in_name', x: 22.5, y: 354, text: 'In', ...jack },
    { kind: 'label', id: 'out_name', x: 67.5, y: 354, text: 'Out', plate: true, ...jack },
  ],
  nodes: [
    { id: 'line', type: 'delay' },
    { id: 'dull', type: 'biquadFilter', params: { type: 'lowpass', Q: -3, frequency: TONE } },
    { id: 'again', type: 'gain', params: { gain: 0 } },
    { id: 'wet', type: 'gain', params: { gain: 0 } },
    { id: 'dry', type: 'gain', params: { gain: 1 } },
    // The dry side gives way by as much as the wet one comes in.
    { id: 'amount', type: 'constantSource', params: { offset: 0 } },
    { id: 'less', type: 'gain', params: { gain: -1 } },
  ],
  wires: [
    ['in', 'dry.in'],
    ['in', 'line.in'],
    ['line.out', 'dull.in'],
    ['dull.out', 'again.in'],
    ['again.out', 'line.in'],
    ['dull.out', 'wet.in'],
    ['wet.out', 'out'],
    ['dry.out', 'out'],
    ['time', 'line.delayTime'],
    ['feedback', 'again.gain'],
    ['mix', 'wet.gain'],
    ['mix', 'amount.offset'],
    ['amount.out', 'less.in'],
    ['less.out', 'dry.gain'],
    ['wet.out', 'lamp_left'],
    ['dry.out', 'lamp_left'],
    ['wet.out', 'lamp_right'],
    ['dry.out', 'lamp_right'],
  ],
});
