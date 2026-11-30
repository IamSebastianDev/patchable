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
 * A river that comes up from below and parts, its two arms running off the panel.
 * The notes that sound go left and the ones passed over right. Its
 * banks are drawn one by one, so that no line closes an arm at the edge.
 */
const banks = {
  west: 'M 104 308 C 104 288 118 278 108 264 C 90 244 50 256 0 232',
  between: 'M 0 208 C 40 214 82 214 120 230 C 158 246 196 240 240 240',
  east: 'M 240 268 C 200 270 156 262 138 274 C 128 282 130 296 130 308',
};

/** The water between the banks. */
const water = [banks.west, banks.between.replace('M', 'L'), banks.east.replace('M', 'L'), 'Z'].join(
  ' ',
);

/** A current in each arm. */
const ripples = 'M 106 246 C 76 236 40 234 6 220 M 136 252 C 166 258 200 254 236 254';

const picture: Control[] = [
  { kind: 'line', id: 'stream', x: 0, y: 0, d: water, width: 0, filled: true },
  { kind: 'led', id: 'source', x: 120, y: 288, size: 34, color: 'slate', behind: 'stream' },
  { kind: 'led', id: 'taken', x: 46, y: 230, size: 52, color: 'teal', behind: 'stream' },
  { kind: 'led', id: 'passed', x: 190, y: 255, size: 52, color: 'cobalt', behind: 'stream' },
  { kind: 'line', id: 'banks', x: 0, y: 0, d: Object.values(banks).join(' '), width: 1.2 },
  { kind: 'line', id: 'ripples', x: 0, y: 0, d: ripples, width: 0.8 },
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
  { kind: 'jack', id: 'clock', dir: 'in', x: 30, y: 336, gate: true },
  { ...name, id: 'clock_name', text: 'clock', x: 30, y: 359 },
  { kind: 'jack', id: 'reset', dir: 'in', x: 72, y: 336, gate: true },
  { ...name, id: 'reset_name', text: 'reset', x: 72, y: 359 },
  { kind: 'jack', id: 'pitch', dir: 'out', x: 168, y: 336 },
  { ...name, id: 'pitch_name', text: 'pitch', x: 168, y: 359 },
  { kind: 'jack', id: 'gate', dir: 'out', x: 210, y: 336, gate: true },
  { ...name, id: 'gate_name', text: 'gate', x: 210, y: 359 },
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
    ]),
    ...steps.flatMap(({ step, block, own }): ModuleSpec['wires'] => [
      [`note${step}`, `${block}.step${own}`],
      [`play${step}`, `${block}.on${own}`],
      [`${block}.lamp${own}`, `step${step}`],
    ]),
    ['held.out', 'pitch'],
    ['count.gate', 'source'],
    ['count.gate', 'silent.a'],
    ['silent.out', 'passed'],
  ],
});
