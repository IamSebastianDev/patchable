import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { grundtonPanel } from '../grundton-panel.js';

/*
 * A state variable filter whose resonance goes past the point where it needs
 * anything going in. It then sings a sine at its cutoff, which V/Oct plays, and
 * a pulse at Ping strikes it like a drum.
 */
const code = `// @in1 In
// @in2 CV
// @in3 V/Oct
// @in4 Ping
// @p1 Cutoff
// @p2 Resonance
// @p3 CV amount
// @p4 Drive
// @out1 Low pass
// @out2 Band pass

// What the two integrators of the filter hold.
let band = 0;
let low = 0;
let ringing = 0;

return () => {
  const cents = inputs[1] * p[2] + inputs[2] * 1200;
  const hz = Math.min(sampleRate * 0.45, Math.max(16, p[0] * 2 ** (cents / 1200)));
  const g = Math.tan((Math.PI * hz) / sampleRate);

  // Damping runs out at 0.85 of the way, past which the filter feeds itself.
  const resonance = Math.min(1, Math.max(0, p[1]));
  const damping =
    resonance < 0.85 ? 2 * ((0.85 - resonance) / 0.85) ** 2 : (0.85 - resonance) * 0.67;
  // The louder it rings, the more it is held back, so that it never runs away.
  const k = damping + 0.35 * ringing * ringing;

  // Drive blends into a hotter, rounded off copy of what comes in.
  const drive = Math.min(1, Math.max(0, p[3]));
  const dry = inputs[0];
  const input = dry + (Math.tanh(dry * (1 + 4 * drive)) - dry) * drive;
  // A breath of noise, without which silence would stay silent for ever.
  const breath = (Math.random() - 0.5) * 1e-5;

  // A strike goes straight into the filter, whatever its pitch.
  if (rising(0, inputs[3])) band += 1;

  const high = (input + breath - low - (g + k) * band) / (1 + g * (g + k));
  const first = g * high + band;
  const second = g * first + low;
  band = g * high + first;
  low = g * first + second;
  ringing = first;

  out[0] = second;
  out[1] = first;
};
`;

const parts: PartTexts = {
  cutoff: ['Cutoff', 'Where the filter turns, and the note it sings, in Hz.'],
  res: ['Resonance', 'Emphasises the cutoff. Near the top the filter sings by itself.'],
  amount: ['CV amount', 'How far CV moves the cutoff, in cents.'],
  drive: ['Drive', 'Pushes what comes in, for grit.'],
  cv: ['CV', 'A voltage that sweeps the cutoff, such as an envelope or LFO.'],
  voct: ['V/Oct', 'Each volt is an octave: play the singing filter as a voice.'],
  ping: ['Ping', 'A pulse here strikes the filter, which rings as long as Resonance lets it.'],
  in: ['In', 'The sound to filter.'],
  band: ['Band', 'Only what lies around the cutoff.'],
  out: ['Low', 'What lies below the cutoff.'],
};

const knob = { kind: 'knob', cap: 'chalk' } as const;
const small = { ...knob, y: 190, size: 28, min: 0, max: 1 } as const;
const name = { kind: 'label', y: 224 } as const;
const jack = { size: 7, color: 'chalk' } as const;

/** A filter that is also a sine oscillator and a drum, lit by CV and Ping. */
export const grundtonFilter: ModuleSpec = withParts(parts)({
  id: 'Grundton:Filter',
  name: 'Filter',
  manual: `## Getting started

Patch an oscillator or other sound to **In**, then take **Low** or **Band** to an amplifier. Sweep **Cutoff** and raise **Resonance** to emphasize it.

Patch an envelope or LFO to **CV** and set its amount. At high resonance the filter can sing; **V/Oct** sets its pitch and **Ping** strikes it.`,
  creator: 'Grundton',
  description: 'Resonant filter that sings by itself and rings when pinged.',
  category: 'Filters',
  tags: ['vcf', 'filter', 'low pass', 'band pass', 'self oscillating', 'ping'],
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
    { ...small, id: 'res', x: 24, default: 0.4 },
    { ...small, id: 'amount', x: 60, max: 6000, default: 2400 },
    { ...small, id: 'drive', x: 96, default: 0 },
    { ...name, id: 'res_name', x: 24, text: 'Res' },
    { ...name, id: 'amount_name', x: 60, text: 'CV' },
    { ...name, id: 'drive_name', x: 96, text: 'Drive' },
    { kind: 'jack', id: 'cv', x: 24, y: 278, dir: 'in' },
    { kind: 'jack', id: 'voct', x: 60, y: 278, dir: 'in' },
    { kind: 'jack', id: 'ping', x: 96, y: 278, dir: 'in', gate: true },
    { kind: 'jack', id: 'in', x: 24, y: 331, dir: 'in' },
    { kind: 'jack', id: 'band', x: 60, y: 331, dir: 'out' },
    { kind: 'jack', id: 'out', x: 96, y: 331, dir: 'out' },
    { kind: 'label', id: 'cv_name', x: 24, y: 301, text: 'CV', ...jack },
    { kind: 'label', id: 'voct_name', x: 60, y: 301, text: 'V/Oct', ...jack },
    { kind: 'label', id: 'ping_name', x: 96, y: 301, text: 'Ping', ...jack },
    { kind: 'label', id: 'in_name', x: 24, y: 354, text: 'In', ...jack },
    { kind: 'label', id: 'band_name', x: 60, y: 354, text: 'Band', plate: true, ...jack },
    { kind: 'label', id: 'out_name', x: 96, y: 354, text: 'Low', plate: true, ...jack },
  ],
  nodes: [{ id: 'svf', type: 'firmware', code }],
  wires: [
    ['in', 'svf.in1'],
    ['cv', 'svf.in2'],
    ['voct', 'svf.in3'],
    ['ping', 'svf.in4'],
    ['cutoff', 'svf.p1'],
    ['res', 'svf.p2'],
    ['amount', 'svf.p3'],
    ['drive', 'svf.p4'],
    ['svf.out1', 'out'],
    ['svf.out2', 'band'],
    ['cv', 'lamp_left'],
    ['ping', 'lamp_left'],
    ['cv', 'lamp_right'],
    ['ping', 'lamp_right'],
  ],
});
