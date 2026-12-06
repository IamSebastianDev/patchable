import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';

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
    y: 264,
    jacks: [
      { id: 'pitch', from: 'pitch', text: 'PTCH' },
      { id: 'gate', from: 'gate', text: 'GT', gate: true },
      { id: 'trigger', from: 'trigger', text: 'TRG', gate: true },
      { id: 'velocity', from: 'velocity', text: 'VL' },
    ],
  },
  {
    y: 322,
    jacks: [
      { id: 'bend', from: 'bend', text: 'BND' },
      { id: 'mod', from: 'mod', text: 'MD' },
      { id: 'cc', from: 'control', text: 'CC' },
      { id: 'clock', from: 'clock', text: 'CLCK', gate: true },
    ],
  },
];

/** Four to a row, evenly across the panel. */
const column = (index: number) => 18 + index * 28;

const outputs = rows.flatMap(({ y, jacks }) =>
  jacks.map((jack, index) => ({ ...jack, x: column(index), y })),
);

/** Notes from a MIDI device or the computer's keys, picked on its screen. */
export const ioMidi: ModuleSpec = withParts(parts)({
  id: 'IO Systems:MIDI',
  name: 'MIDI',
  manual: `## Getting started

Connect a MIDI device or use the computer keyboard. Patch **Pitch** to an oscillator’s V/Oct input and **Gate** to an envelope or voice.

Use **Velocity**, **Bend**, **Mod**, and the selected **CC** to add expression. **Clock** follows the device’s MIDI clock.`,
  creator: 'IO Systems',
  description: 'Plays the rack from a MIDI device or the computer’s keys.',
  label: 'IO MIDI',
  category: 'Controllers',
  tags: ['midi', 'keyboard', 'cv', 'gate'],
  hp: 8,
  color: 'coal',
  finish: 'machined',
  controls: [
    { kind: 'display', id: 'screen', x: 60, y: 57, size: 100, height: 34 },
    {
      kind: 'knob',
      id: 'controller',
      x: 60,
      y: 131,
      size: 30,
      min: 0,
      max: 127,
      default: 74,
      format: 'whole',
    },
    { kind: 'label', id: 'controller_name', x: 60, y: 157, text: 'CC no' },
    { kind: 'led', id: 'lamp_left', x: 32, y: 200, size: 12, color: 'coal' },
    { kind: 'led', id: 'lamp_right', x: 88, y: 200, size: 12, color: 'coal' },
    { kind: 'label', id: 'lamp_left_name', x: 32, y: 219, text: 'Gate' },
    { kind: 'label', id: 'lamp_right_name', x: 88, y: 219, text: 'Vel' },
    ...outputs.flatMap(({ id, text, x, y, gate = false }): Control[] => [
      { kind: 'jack', id, x, y, dir: 'out', gate },
      {
        kind: 'label',
        id: `${id}_name`,
        x,
        y: y + 25,
        text,
        size: 7,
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
