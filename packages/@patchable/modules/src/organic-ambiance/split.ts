import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

/** A line to start with, in semitones above C1, and which of it sounds. */
const tune = [0, 7, 10, 3, 12, 5, 15];
const playing = [true, false, true, true, false, true, false];

/** Seven steps side by side, each with the block of four that holds it. */
const steps = tune.map((note, index) => ({
  step: index + 1,
  note,
  plays: playing[index]!,
  x: 18 + index * 34,
  block: index < 4 ? 'low' : 'high',
  own: (index % 4) + 1,
}));

const parts: PartTexts = {
  ...Object.fromEntries(
    steps.flatMap(({ step }) => [
      [`note${step}`, [`Note ${step}`, `The pitch of step ${step}.`] as const],
      [`play${step}`, [`Play ${step}`, `Step ${step} sounds while on.`] as const],
    ]),
  ),
  tempo: ['Tempo', 'Beats per minute, at four steps to a beat, while nothing is at Clock.'],
  clock: ['Clock', 'An outside clock: each pulse is a step.'],
  reset: ['Reset', 'Back to the first step.'],
  pitch: ['Pitch', 'The last note that sounded, 1 per octave.'],
  gate: ['Gate', 'On while a step that is switched on plays.'],
};

/*
 * The picture is one tree, up from the bottom edge, in seven branches. Its outline
 * goes from the foot of the trunk round every tip and back, and is left open at the
 * bottom, where it runs off the panel.
 */
const tree = [
  'M 100 362 C 108 336 110 312 108 292',
  // The left limb, out to its tip and back, and two branches up from it.
  'C 100 270 84 262 68 252 C 50 240 32 234 12 224',
  'C 32 223 52 228 68 238 C 62 224 54 208 43 192',
  'C 62 210 76 224 82 240 C 88 244 92 247 94 249',
  'C 92 230 88 214 84 201 C 96 212 104 236 108 258',
  // The middle one.
  'C 112 262 114 262 116 262 C 118 240 115 218 121 190',
  'C 126 222 124 244 126 262 C 130 262 132 260 133 258',
  // And the three to the right.
  'C 136 234 146 216 158 202 C 152 214 150 230 148 249',
  'C 151 247 155 244 160 240 C 166 224 178 208 198 191',
  'C 186 210 178 224 173 236 C 190 226 208 222 228 219',
  'C 212 232 192 240 174 252 C 156 262 142 270 132 292',
  'C 130 312 132 336 140 362',
].join(' ');

/** Grain up the trunk, and on into the outer limbs. */
const grain = [
  'M 115 362 C 119 330 118 300 115 284 C 106 262 84 252 66 245 C 48 238 34 232 22 227',
  'M 125 362 C 121 330 122 300 125 284 C 134 264 150 254 166 245 C 184 234 202 227 218 223',
].join(' ');

/** A light in one half of the crown. */
const crown = (id: string, x: number, y: number, color: 'teal' | 'cobalt'): Control => ({
  kind: 'led',
  id,
  x,
  y,
  size: 30,
  color,
  behind: 'tree',
});

// A steady light for the trunk. The left of the crown lights as a note sounds,
// the right as one is passed over.
const picture: Control[] = [
  { kind: 'line', id: 'tree', x: 0, y: 0, d: `${tree} Z`, width: 0, filled: true },
  { kind: 'led', id: 'deep', x: 120, y: 322, size: 34, color: 'slate', behind: 'tree' },
  crown('taken', 46, 222, 'teal'),
  crown('taken2', 94, 232, 'teal'),
  crown('passed', 194, 222, 'cobalt'),
  crown('passed2', 146, 232, 'cobalt'),
  { kind: 'line', id: 'outline', x: 0, y: 0, d: tree, width: 1.2 },
  { kind: 'line', id: 'grain', x: 0, y: 0, d: grain, width: 0.8 },
];

const name = { kind: 'label', size: 8 } as const;

const stepping = steps.flatMap(({ step, note, plays, x }): Control[] => [
  { kind: 'led', id: `step${step}`, x, y: 52, size: 6, color: 'teal' },
  {
    kind: 'knob',
    id: `note${step}`,
    x,
    y: 86,
    min: 0,
    max: 24,
    default: note,
    size: 26,
    format: 'note',
  },
  {
    kind: 'button',
    id: `play${step}`,
    x,
    y: 124,
    size: 18,
    shape: 'square',
    mode: 'toggle',
    default: plays,
    color: 'chalk',
  },
]);

const patching: Control[] = [
  {
    kind: 'knob',
    id: 'tempo',
    x: 120,
    y: 166,
    min: 40,
    max: 240,
    default: 110,
    curve: 'exp',
    format: 'whole',
    size: 32,
  },
  { ...name, id: 'tempo_name', text: 'tempo', x: 152, y: 168 },
  // The jacks stand in a V under the branches, high at the edges and low by the trunk.
  { kind: 'jack', id: 'clock', dir: 'in', x: 24, y: 276, gate: true },
  { ...name, id: 'clock_name', text: 'clock', x: 24, y: 299 },
  { kind: 'jack', id: 'reset', dir: 'in', x: 64, y: 326, gate: true },
  { ...name, id: 'reset_name', text: 'reset', x: 64, y: 349 },
  { kind: 'jack', id: 'pitch', dir: 'out', x: 176, y: 326 },
  { ...name, id: 'pitch_name', text: 'pitch', x: 176, y: 349 },
  { kind: 'jack', id: 'gate', dir: 'out', x: 216, y: 276, gate: true },
  { ...name, id: 'gate_name', text: 'gate', x: 216, y: 299 },
];

/**
 * Seven notes, of which only those switched on are played: the pitch holds
 * through the others. Seven against a bar of eight lets the line wander round
 * the beat.
 */
export const split: ModuleSpec = withParts(parts)({
  name: 'Split',
  creator: 'Organic Ambiance',
  description: 'A seven step sequencer that plays only the notes switched on.',
  label: 'split',
  category: 'Sources',
  tags: ['sequencer', 'melody', 'gate'],
  hp: 16,
  color: 'coal',
  finish: 'gilt',
  controls: [...picture, ...stepping, ...patching],
  // A core that counts to seven, two blocks of four steps, and the pitch held
  // from one sounding step to the next.
  nodes: [
    { id: 'count', type: 'sequencer', params: { length: 7 } },
    { id: 'low', type: 'steps', params: { from: 1 } },
    { id: 'high', type: 'steps', params: { from: 5 } },
    { id: 'held', type: 'sampleHold' },
    // A step that counts but gives no gate was passed over.
    { id: 'silent', type: 'logic', params: { mode: 'xor' } },
    { id: 'half', type: 'constantSource', params: { offset: 0.5 } },
  ],
  wires: [
    ['clock', 'count.clock'],
    ['reset', 'count.reset'],
    ['tempo', 'count.tempo'],
    ...['low', 'high'].flatMap((block): ModuleSpec['wires'] => [
      ['count.position', `${block}.position`],
      ['count.gate', `${block}.pulse`],
      [`${block}.cv`, 'held.in'],
      [`${block}.gate`, 'held.trigger'],
      [`${block}.gate`, 'gate'],
      [`${block}.gate`, 'silent.b'],
      [`${block}.gate`, 'taken'],
      [`${block}.gate`, 'taken2'],
    ]),
    ...steps.flatMap(({ step, block, own }): ModuleSpec['wires'] => [
      [`note${step}`, `${block}.step${own}`],
      [`play${step}`, `${block}.on${own}`],
      [`${block}.lamp${own}`, `step${step}`],
    ]),
    ['held.out', 'pitch'],
    ['half.out', 'deep'],
    ['count.gate', 'silent.a'],
    ['silent.out', 'passed'],
    ['silent.out', 'passed2'],
  ],
});
