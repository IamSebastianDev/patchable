import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B', 'High C'];
/** Where each key sits, in white keys from the left: black ones lie between. */
const PLACES = [0, 0.5, 1, 1.5, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6, 7];

const keys = NOTES.map((note, index) => {
  const black = note.includes('#');

  return {
    id: `key${index + 1}`,
    note,
    port: `voice.k${index + 1}`,
    x: 17.5 + PLACES[index]! * 25,
    y: black ? 160 : 196,
    cap: black ? ('coal' as const) : ('chalk' as const),
  };
});

const parts: PartTexts = {
  ...Object.fromEntries(
    keys.map(({ id, note }) => [id, [note, `Plays ${note} while held.`] as const]),
  ),
  octave: ['Octave', 'Moves the keys up or down by whole octaves.'],
  pitch: ['Pitch', 'The note, 1 per octave.'],
  gate: ['Gate', 'Up while a key is held.'],
  trigger: ['Trig', 'A pulse with each new note.'],
};

const jacks = [
  { id: 'pitch', text: 'Pitch', x: 70 },
  { id: 'gate', text: 'Gate', x: 125 },
  { id: 'trigger', text: 'Trig', x: 180 },
];

/** One octave of keys to press, as a small keyboard has them. */
export const mkKeys: ModuleSpec = withParts(parts)({
  name: 'MK KEYS',
  creator: 'Make Krach',
  description: 'An octave of keys to play by hand, with pitch, gate and trigger.',
  label: 'MK KEYS',
  category: 'Sources',
  tags: ['keyboard', 'keys', 'cv', 'gate'],
  hp: 14,
  color: 'graphite',
  finish: 'machined',
  controls: [
    {
      id: 'octave',
      kind: 'knob',
      x: 105,
      y: 84,
      size: 36,
      min: -3,
      max: 3,
      default: 0,
      format: 'whole',
    },
    { id: 'octave_name', kind: 'label', text: 'Octave', x: 105, y: 116 },
    ...keys.map(
      ({ id, x, y, cap }) => ({ id, kind: 'button', shape: 'square', x, y, cap }) as const,
    ),
    ...keys
      .filter(({ note }) => !note.includes('#'))
      .map(({ id, note, x }) => ({
        id: `${id}_name`,
        kind: 'label' as const,
        text: note === 'High C' ? 'C' : note,
        x,
        y: 220,
      })),
    ...jacks.flatMap(({ id, text, x }): ModuleSpec['controls'] => [
      { id, kind: 'jack', dir: 'out', x, y: 308 },
      { id: `${id}_name`, kind: 'label', text, x, y: 336, plate: true },
    ]),
  ],
  nodes: [{ id: 'voice', type: 'keys' }],
  wires: [
    ...keys.map(({ id, port }): [string, string] => [id, port]),
    ['octave', 'voice.octave'],
    ...jacks.map(({ id }): [string, string] => [`voice.${id}`, id]),
  ],
});
