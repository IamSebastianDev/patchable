import { type MidiSource, setMidiSource } from '@patchable/nodes/factories';
import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonMidi } from '../../src/grundton/grundton-midi.js';
import { offline, SAMPLE_RATE } from '../fixtures/offline.js';

/** A device that says what it is told to. */
const fake = () => {
  const listeners = new Set<Parameters<MidiSource['listen']>[0]>();
  const source: MidiSource = {
    devices: () => ['Keystep'],
    listen: (hear) => {
      listeners.add(hear);
      return () => void listeners.delete(hear);
    },
    watch: () => () => undefined,
  };
  const send = (...bytes: number[]) => listeners.forEach((hear) => hear('Keystep', bytes));

  return { source, send };
};

/** Where an output stands a while after the C above middle C is struck. */
const played = async (out: string) => {
  const context = offline();
  const { source, send } = fake();
  setMidiSource(context, source);
  const midi = instantiate(grundtonMidi, context);
  midi.connect(out, context.destination);
  await midi.ready;
  send(0x90, 72, 127);

  return (await context.startRendering()).getChannelData(0)[SAMPLE_RATE / 20];
};

test.each([
  ['pitch', 1],
  ['gate', 1],
  ['velocity', 1],
])('gives a note at its %s output', async (out, expected) => {
  expect(await played(out)).toBeCloseTo(expected, 2);
});
