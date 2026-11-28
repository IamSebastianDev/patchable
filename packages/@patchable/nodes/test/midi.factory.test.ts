import { expect, test } from 'vitest';
import type { MenuView } from '@patchable/spec';
import type { MidiSource } from '../src/midi/midi-source.js';
import { setMidiSource } from '../src/midi/midi-source-of.js';
import { factories } from '../src/registry.factory.js';
import { offline, SAMPLE_RATE } from './fixtures/offline.js';

/** A source that says what it is told to. */
const fake = (...names: string[]) => {
  const listeners = new Set<Parameters<MidiSource['listen']>[0]>();
  const source: MidiSource = {
    devices: () => names,
    listen: (hear) => {
      listeners.add(hear);
      return () => void listeners.delete(hear);
    },
    watch: () => () => undefined,
  };
  const send = (device: string, ...bytes: number[]) =>
    listeners.forEach((hear) => hear(device, bytes));

  return { source, send, listeners };
};

const connected = () => {
  const context = offline();
  const { source, send, listeners } = fake('Keystep', 'Other');
  setMidiSource(context, source);
  const node = factories.midi(context);

  return { context, node, send, listeners };
};

/** What an output stands at a while after what was sent. */
const level = async (
  output: string,
  play: (made: ReturnType<typeof connected>) => void,
  at = 0.05,
) => {
  const made = connected();
  play(made);
  made.node.outputs[output]!.connect(made.context.destination);
  const samples = (await made.context.startRendering()).getChannelData(0);

  return Math.round(samples[at * SAMPLE_RATE]! * 100) / 100;
};

const isMenu = (told: unknown): told is MenuView =>
  typeof told === 'object' && told !== null && 'items' in told;

type Made = ReturnType<typeof connected>;

const high = ({ send }: Made) => send('Keystep', 0x90, 72, 127);
const middle = ({ send }: Made) => send('Keystep', 0x90, 60, 100);
const overlapping = ({ send }: Made) => {
  send('Keystep', 0x90, 48, 100);
  send('Keystep', 0x90, 72, 100);
  // A note on at no speed is a note off.
  send('Keystep', 0x90, 72, 0);
};
const turned = ({ send }: Made) => {
  send('Keystep', 0xe0, 0, 0);
  send('Keystep', 0xb0, 1, 127);
  send('Keystep', 0xb0, 74, 127);
};
const elsewhere = ({ node, send }: Made) => {
  node.choose!('device', 'Keystep');
  node.choose!('channel', '2');
  send('Other', 0x91, 60, 100);
  send('Keystep', 0x90, 60, 100);
};
const chosen = (made: Made) => {
  elsewhere(made);
  made.send('Keystep', 0x91, 60, 100);
};

test('gives the pitch from middle C, a gate and the velocity of a held key', async () => {
  expect([
    await level('pitch', high),
    await level('gate', high),
    await level('velocity', high),
  ]).toEqual([1, 1, 1]);
});

test('pulses a trigger with a new note', async () => {
  expect([await level('trigger', middle, 0.002), await level('trigger', middle, 0.02)]).toEqual([
    1, 0,
  ]);
});

test('goes back to the key still held when the latest is let go', async () => {
  expect([await level('pitch', overlapping), await level('gate', overlapping)]).toEqual([-1, 1]);
});

test('follows the bend, the mod wheel and the chosen controller', async () => {
  expect([
    await level('bend', turned),
    await level('mod', turned),
    await level('control', turned),
  ]).toEqual([-1, 1, 1]);
});

test('hears only the device and channel chosen', async () => {
  expect([await level('gate', elsewhere), await level('gate', chosen)]).toEqual([0, 1]);
});

test('offers a menu of the devices, keeping one that is gone', () => {
  const { node } = connected();
  const first = node.view!();
  expect(node.view!()).toBe(first);
  node.choose!('device', 'Gone');
  const menu = node.view!();
  if (!isMenu(menu)) throw new Error('No menu.');

  expect(menu.items[0]!.options.map(({ label }) => label)).toEqual([
    'All devices',
    'Keystep',
    'Other',
    'Gone (missing)',
  ]);
});

test('lets go of the source when disposed', () => {
  const { node, listeners } = connected();
  node.dispose();

  expect(listeners.size).toBe(0);
});
