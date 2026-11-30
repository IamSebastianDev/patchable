import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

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

/** The jacks in two columns, with the node output each one gives. */
const outputs = [
  { id: 'pitch', from: 'pitch', text: 'Pitch', x: 32, y: 184 },
  { id: 'gate', from: 'gate', text: 'Gate', x: 88, y: 184 },
  { id: 'trigger', from: 'trigger', text: 'Trig', x: 32, y: 230 },
  { id: 'velocity', from: 'velocity', text: 'Vel', x: 88, y: 230 },
  { id: 'bend', from: 'bend', text: 'Bend', x: 32, y: 276 },
  { id: 'mod', from: 'mod', text: 'Mod', x: 88, y: 276 },
  { id: 'cc', from: 'control', text: 'CC', x: 32, y: 322 },
  { id: 'clock', from: 'clock', text: 'Clock', x: 88, y: 322 },
];

/** Notes from a MIDI device, or the computer's keys, picked on its screen. */
export const mkMidi: ModuleSpec = withParts(parts)({
  name: 'MK MIDI',
  creator: 'Make Klang',
  description: 'Plays the rack from a MIDI device or the computer’s keys.',
  label: 'MK MIDI',
  category: 'Sources',
  tags: ['midi', 'keyboard', 'cv', 'gate'],
  hp: 8,
  color: 'coal',
  finish: 'machined',
  controls: [
    { id: 'screen', kind: 'display', x: 60, y: 60, size: 108, height: 42 },
    { id: 'lamp', kind: 'led', x: 88, y: 122, size: 12 },
    { id: 'lamp_name', kind: 'label', text: 'Note', x: 88, y: 146 },
    {
      id: 'controller',
      kind: 'knob',
      x: 32,
      y: 122,
      size: 28,
      min: 0,
      max: 127,
      default: 74,
      format: 'whole',
    },
    { id: 'controller_name', kind: 'label', text: 'CC No', x: 32, y: 146 },
    ...outputs.flatMap(({ id, text, x, y }): ModuleSpec['controls'] => [
      { id, kind: 'jack', dir: 'out', x, y },
      { id: `${id}_name`, kind: 'label', text, x, y: y + 22 },
    ]),
  ],
  nodes: [{ id: 'port', type: 'midi' }],
  wires: [
    ['controller', 'port.ccNumber'],
    ['port.view', 'screen'],
    ['port.gate', 'lamp'],
    ...outputs.map(({ id, from }): [string, string] => [`port.${from}`, id]),
  ],
});
