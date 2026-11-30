import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';
import { grundtonPanel } from './grundton-panel.js';

const parts: PartTexts = {
  controller: ['CC', 'Which controller the CC output follows, by its number.'],
  pitch: ['Pitch', 'The note, 1 per octave from middle C.'],
  gate: ['Gate', 'Up while a key is held.'],
  trigger: ['Trig', 'A pulse with each new note.'],
  velocity: ['Velocity', 'How hard the key was struck, 0 to 1.'],
  bend: ['Bend', 'The pitch wheel, -1 to 1.'],
  mod: ['Mod', 'The mod wheel, 0 to 1.'],
  cc: ['CC out', 'The chosen controller, 0 to 1.'],
  clock: ['Clock', 'A pulse every sixteenth of the device’s clock.'],
};

/** The two rows of outputs: a note on the upper, what else the device sends below. */
const rows = [
  {
    y: 284,
    jacks: [
      { id: 'pitch', from: 'pitch', text: 'Pitch' },
      { id: 'gate', from: 'gate', text: 'Gate', gate: true },
      { id: 'trigger', from: 'trigger', text: 'Trig', gate: true },
      { id: 'velocity', from: 'velocity', text: 'Vel' },
    ],
  },
  {
    y: 332,
    jacks: [
      { id: 'bend', from: 'bend', text: 'Bend' },
      { id: 'mod', from: 'mod', text: 'Mod' },
      { id: 'cc', from: 'control', text: 'CC' },
      { id: 'clock', from: 'clock', text: 'Clock', gate: true },
    ],
  },
];

/** Four to a row, evenly across the panel. */
const column = (index: number) => 15 + index * 30;

const outputs = rows.flatMap(({ y, jacks }) =>
  jacks.map((jack, index) => ({ ...jack, x: column(index), y })),
);

/**
 * Notes from a MIDI device, or the computer's keys, picked on its screen. Its
 * overtones are lit by the gate on the left and the velocity on the right.
 */
export const grundtonMidi: ModuleSpec = withParts(parts)({
  name: 'Grundton MIDI',
  creator: 'Grundton',
  description: 'Plays the rack from a MIDI device or the computer’s keys.',
  category: 'Sources',
  tags: ['midi', 'keyboard', 'cv', 'gate'],
  hp: 8,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 8, title: 'MIDI' }),
    { kind: 'display', id: 'screen', x: 60, y: 108, size: 104, height: 42 },
    {
      kind: 'knob',
      id: 'controller',
      x: 60,
      y: 188,
      size: 36,
      min: 0,
      max: 127,
      default: 74,
      format: 'whole',
      cap: 'chalk',
    },
    { kind: 'label', id: 'controller_name', x: 60, y: 224, text: 'CC no' },
    ...outputs.flatMap(({ id, text, x, y, gate = false }): Control[] => [
      { kind: 'jack', id, x, y, dir: 'out', gate },
      {
        kind: 'label',
        id: `${id}_name`,
        x,
        y: y + 22,
        text,
        size: 7,
        color: 'chalk',
        plate: true,
      },
    ]),
  ],
  nodes: [{ id: 'port', type: 'midi' }],
  wires: [
    ['controller', 'port.ccNumber'],
    ['port.view', 'screen'],
    ['port.gate', 'lamp_left'],
    ['port.velocity', 'lamp_right'],
    ...outputs.map(({ id, from }): [string, string] => [`port.${from}`, id]),
  ],
});
