import type { Part } from '@patchable/editor';
import type { Control } from '@patchable/spec';

/** The groups panel parts are offered in, in order. Printing holds decals too. */
export const partGroups = ['Controls', 'Indicators', 'Jacks', 'Sockets', 'Printing'] as const;

type Guide = {
  readonly title: string;
  readonly group: (typeof partGroups)[number];
  /** What it is for, and what it goes with. */
  readonly description: string;
  /** One of it to be shown, wherever it is put. */
  readonly sample: Control;
};

const range = { min: 0, max: 1, default: 0.65 };

/** Each panel part as it is introduced to someone. The type asks for every one. */
export const partGuide: Readonly<Record<Part, Guide>> = {
  knob: {
    title: 'Knob',
    group: 'Controls',
    description: 'Turns a number in a range. Wire it to a value or parameter of a node.',
    sample: { id: 'sample', kind: 'knob', size: 40, ...range },
  },
  slider: {
    title: 'Slider',
    group: 'Controls',
    description: 'The same as a knob, moved along a track.',
    sample: { id: 'sample', kind: 'slider', ...range },
  },
  switch: {
    title: 'Switch',
    group: 'Controls',
    description:
      'Stands on one of several options, as a toggle, rocker, dial or lamps. Picks a mode, or numbers one for firmware.',
    sample: { id: 'sample', kind: 'switch', options: ['off', 'on'], default: 'on' },
  },
  button: {
    title: 'Button',
    group: 'Controls',
    description: 'Sends a gate while pressed, or until pressed again. Round, or a square pad.',
    sample: { id: 'sample', kind: 'button' },
  },
  led: {
    title: 'LED',
    group: 'Indicators',
    description:
      'Lights with the signal wired to it: as bright as it is, or on past a threshold. Set behind a decal, image or line, it shines through that shape.',
    sample: { id: 'sample', kind: 'led', size: 14 },
  },
  meter: {
    title: 'Meter',
    group: 'Indicators',
    description: 'A column that fills with how strong a signal is.',
    sample: { id: 'sample', kind: 'meter' },
  },
  display: {
    title: 'Display',
    group: 'Indicators',
    description:
      'A small screen for what is wired to it: a switch’s option, a scope’s traces, a menu, or what firmware draws.',
    sample: { id: 'sample', kind: 'display', size: 120, height: 28 },
  },
  input: {
    title: 'Input',
    group: 'Jacks',
    description: 'Takes a cable from another module. Wire it on to a node.',
    sample: { id: 'sample', kind: 'jack', dir: 'in' },
  },
  output: {
    title: 'Output',
    group: 'Jacks',
    description: 'Gives what is wired to it, for a cable to take to another module.',
    sample: { id: 'sample', kind: 'jack', dir: 'out' },
  },
  audio_socket: {
    title: '6.35 mm',
    group: 'Sockets',
    description: 'A large audio socket. Only for the look of it: it takes no cable.',
    sample: { id: 'sample', kind: 'socket', type: 'audio' },
  },
  phones_socket: {
    title: 'Phones',
    group: 'Sockets',
    description: 'A small headphone socket with a round collar. Only for the look of it.',
    sample: { id: 'sample', kind: 'socket', type: 'phones' },
  },
  rca_socket: {
    title: 'RCA',
    group: 'Sockets',
    description: 'A phono socket, with a ring in a colour of your choice. Only for the look of it.',
    sample: { id: 'sample', kind: 'socket', type: 'rca' },
  },
  xlr_socket: {
    title: 'XLR',
    group: 'Sockets',
    description: 'A three pin microphone socket, at least 6 HP wide. Only for the look of it.',
    sample: { id: 'sample', kind: 'socket', type: 'xlr' },
  },
  combo_socket: {
    title: 'Combo',
    group: 'Sockets',
    description: 'XLR and 6.35 mm in one, at least 6 HP wide. Only for the look of it.',
    sample: { id: 'sample', kind: 'socket', type: 'combo' },
  },
  midi_socket: {
    title: 'MIDI DIN',
    group: 'Sockets',
    description:
      'A five pin MIDI socket, at least 5 HP wide unless turned. Only for the look of it.',
    sample: { id: 'sample', kind: 'socket', type: 'midi' },
  },
  usb_c: {
    title: 'USB-C',
    group: 'Sockets',
    description: 'A USB-C port. Only for the look of it.',
    sample: { id: 'sample', kind: 'socket', type: 'usb-c' },
  },
  usb_b: {
    title: 'USB-B',
    group: 'Sockets',
    description: 'The square USB port of an instrument. Only for the look of it.',
    sample: { id: 'sample', kind: 'socket', type: 'usb-b' },
  },
  sd_slot: {
    title: 'SD card',
    group: 'Sockets',
    description:
      'A slot for a memory card, at least 6 HP wide unless turned. Only for the look of it.',
    sample: { id: 'sample', kind: 'socket', type: 'sd' },
  },
  microsd_slot: {
    title: 'microSD',
    group: 'Sockets',
    description: 'A slot for a tiny memory card. Only for the look of it.',
    sample: { id: 'sample', kind: 'socket', type: 'microsd' },
  },
  dc_socket: {
    title: 'DC power',
    group: 'Sockets',
    description: 'A barrel power inlet. It powers nothing. Only for the look of it.',
    sample: { id: 'sample', kind: 'socket', type: 'dc' },
  },
  line: {
    title: 'Line',
    group: 'Printing',
    description: 'A line, curve or ring printed on the panel, from an SVG path.',
    sample: { id: 'sample', kind: 'line', d: 'M-50 16C-20 -34 20 34 50 -16', width: 2 },
  },
  label: {
    title: 'Label',
    group: 'Printing',
    description: 'Lettering anywhere on the panel, plain or on a plate. No part names itself.',
    sample: { id: 'sample', kind: 'label', text: 'Cutoff', size: 12 },
  },
};
