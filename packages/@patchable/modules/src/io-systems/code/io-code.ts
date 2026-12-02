import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';

/** A struck voice, to take apart: tone, noise and a falling level. */
const code = `// A comment like these names a port on the board.
// @in1 Strike
// @in2 Pitch
// @p1 Pitch
// @p2 Decay
// @p3 Noise
// @p4 Level
// @out1 Voice
// @out2 Envelope

// Above the return runs once.
const wave = (phase) => Math.sin(2 * Math.PI * phase);
let level = 0;
let phase = 0;

// What is returned runs once per sample.
return () => {
  if (rising(0, inputs[0])) level = 1;
  level *= 1 - 1 / (p[1] * sampleRate + 1);

  // With nothing patched to Pitch, the knob alone decides.
  const hertz = p[0] * (patched[1] ? 2 ** inputs[1] : 1);
  phase = (phase + hertz / sampleRate) % 1;
  const noise = Math.random() * 2 - 1;

  show(Math.round(hertz) + 'HZ');
  out[1] = level;
  return (wave(phase) + (noise - wave(phase)) * p[2]) * level * p[3];
};
`;

const parts: PartTexts = {
  pitch: ['P1', 'The firmware’s p[0]. As it comes, the pitch.'],
  decay: ['P2', 'The firmware’s p[1]. As it comes, how long a hit rings.'],
  noise: ['P3', 'The firmware’s p[2]. As it comes, from tone to noise.'],
  level: ['P4', 'The firmware’s p[3]. As it comes, how loud.'],
  hit: ['Hit', 'Strikes by hand, along with In 1.'],
  in1: ['In 1', 'The firmware’s inputs[0]. As it comes, strikes it.'],
  in2: ['In 2', 'The firmware’s inputs[1]. As it comes, pitch at 1 per octave.'],
  out1: ['Out 1', 'The firmware’s out[0]. As it comes, the voice.'],
  out2: ['Out 2', 'The firmware’s out[1]. As it comes, its falling level.'],
};

const knob = { kind: 'knob', size: 30 } as const;

const jacks = [
  { id: 'in1', dir: 'in', text: 'In 1', x: 32, y: 264 },
  { id: 'in2', dir: 'in', text: 'In 2', x: 88, y: 264 },
  { id: 'out1', dir: 'out', text: 'Out 1', x: 32, y: 322 },
  { id: 'out2', dir: 'out', text: 'Out 2', x: 88, y: 322 },
] as const;

/** A module to write: open it in the workshop, where its code is under the stage. */
export const ioCode: ModuleSpec = withParts(parts)({
  id: 'IO Systems:Code',
  name: 'Code',
  manual: `## Getting started

Patch **Out 1** to an output and press **Hit** to hear the supplied voice. An external trigger at **In 1** plays it too.

Open the module in the Workshop to change its firmware. P1–P4 and the two inputs and outputs are available to your code.`,
  creator: 'IO Systems',
  description: 'A voice you write: its sound is code, edited in the workshop.',
  label: 'IO CODE',
  category: 'Sources',
  tags: ['dsp', 'code'],
  hp: 8,
  color: 'coal',
  finish: 'machined',
  controls: [
    { id: 'screen', kind: 'display', x: 60, y: 52, size: 84, height: 24, style: 'segment' },
    {
      id: 'pitch',
      ...knob,
      x: 32,
      y: 102,
      min: 30,
      max: 1000,
      default: 110,
      curve: 'exp',
      format: 'hz',
    },
    {
      id: 'decay',
      ...knob,
      x: 88,
      y: 102,
      min: 0.01,
      max: 2,
      default: 0.15,
      curve: 'exp',
      format: 'time',
    },
    { id: 'noise', ...knob, x: 32, y: 160, min: 0, max: 1, default: 0, format: 'percent' },
    { id: 'level', ...knob, x: 88, y: 160, min: 0, max: 1, default: 0.8, format: 'percent' },
    { id: 'hit', kind: 'button', shape: 'square', x: 60, y: 212 },
    { id: 'pitch_name', kind: 'label', text: 'P1', x: 32, y: 126 },
    { id: 'decay_name', kind: 'label', text: 'P2', x: 88, y: 126 },
    { id: 'noise_name', kind: 'label', text: 'P3', x: 32, y: 184 },
    { id: 'level_name', kind: 'label', text: 'P4', x: 88, y: 184 },
    { id: 'hit_name', kind: 'label', text: 'Hit', x: 60, y: 234 },
    ...jacks.flatMap(({ id, dir, text, x, y }): ModuleSpec['controls'] => [
      { id, kind: 'jack', dir, x, y },
      { id: `${id}_name`, kind: 'label', text, x, y: y + 25, plate: dir === 'out' },
    ]),
  ],
  nodes: [{ id: 'dsp', type: 'firmware', code }],
  wires: [
    ['pitch', 'dsp.p1'],
    ['decay', 'dsp.p2'],
    ['noise', 'dsp.p3'],
    ['level', 'dsp.p4'],
    ['hit', 'dsp.in1'],
    ['in1', 'dsp.in1'],
    ['in2', 'dsp.in2'],
    ['dsp.out1', 'out1'],
    ['dsp.out2', 'out2'],
    ['dsp.view', 'screen'],
  ],
});
