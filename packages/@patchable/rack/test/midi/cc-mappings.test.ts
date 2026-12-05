import type { MidiMapping } from '@patchable/spec';
import { expect, test } from 'vitest';
import { applyCc } from '../../src/midi/apply-cc.js';
import { openMidi } from '../../src/midi/open-midi.js';
import { readCc } from '../../src/midi/read-cc.js';
import { createRack } from '../../src/rack/create-rack.js';
import { panel } from '../fixtures/panel.js';

const mapping: MidiMapping = { device: 'Desk', channel: 2, cc: 21 };

const rackWith = (mappings: Readonly<Record<string, MidiMapping>>) =>
  createRack({
    patch: { modules: [{ id: 'one', source: 'test', spec: panel, mappings }], cables: [] },
    openAudio: () => ({ context: new OfflineAudioContext(1, 128, 48_000), close: () => {} }),
    midi: openMidi(),
    settle: 0,
  });

const valuesOf = (rack: ReturnType<typeof createRack>) => rack.patch().modules[0]!.values;

/** What arrives from a device, as the rack takes it. */
const move = (rack: ReturnType<typeof createRack>, bytes: number[], device = 'Desk') => {
  const message = readCc(device, bytes);
  if (message) applyCc(rack.modules(), message);
};

test('takes control changes only', () => {
  const others = [[0x90, 21, 100], [0x80, 21, 0], [0xe0, 0, 64], [0xf8], [0xfa], [0xb0, 123, 0]];

  expect(others.map((bytes) => readCc('Desk', bytes))).toEqual(others.map(() => undefined));
  expect(readCc('Desk', [0xb1, 21, 127])).toEqual({ ...mapping, position: 1 });
});

test('turns only knobs that follow the same device, channel and control', () => {
  const rack = rackWith({ linear: mapping });

  move(rack, [0xb1, 21, 127], 'Other');
  move(rack, [0xb0, 21, 127]);
  move(rack, [0xb1, 22, 127]);
  expect(valuesOf(rack)).toMatchObject({ linear: 0 });

  move(rack, [0xb1, 21, 127]);
  expect(valuesOf(rack)).toMatchObject({ linear: 10, exp: 20, fader: 0 });
});

test('follows the curve of a knob and its whole steps, with one control for many', () => {
  const rack = rackWith({ linear: mapping, exp: mapping, square: mapping, steps: mapping });

  move(rack, [0xb1, 21, 64]);
  const { linear, exp, square, steps } = valuesOf(rack);

  expect(linear).toBeCloseTo((10 * 64) / 127);
  expect(exp).toBeCloseTo(20 * 1000 ** (64 / 127));
  expect(square).toBeCloseTo((64 / 127) ** 2);
  expect(steps).toBe(3);
});

test('keeps mappings with their module, and not with a copy of it', () => {
  const rack = rackWith({ linear: mapping });

  rack.duplicate('one');
  expect(rack.patch().modules.map(({ mappings }) => mappings)).toEqual([
    { linear: mapping },
    undefined,
  ]);

  rack.midi!.forget('one', 'linear');
  expect(rack.patch().modules[0]!.mappings).toBeUndefined();
  rack.undo();
  expect(rack.patch().modules[0]!.mappings).toEqual({ linear: mapping });
  rack.redo();
  expect(rack.patch().modules[0]!.mappings).toBeUndefined();
});

test('drops the mapping of a knob a revised module no longer has', () => {
  const rack = rackWith({ linear: mapping, exp: mapping });
  const controls = panel.controls.filter(({ id }) => id !== 'linear');

  rack.revise({ source: 'test', spec: { ...panel, controls } });

  expect(rack.patch().modules[0]!.mappings).toEqual({ exp: mapping });
});

test('leaves a knob as it was once learning is cancelled', () => {
  const rack = rackWith({ linear: mapping });

  rack.midi!.learn('one', 'linear').cancel();

  expect(rack.patch().modules[0]!.mappings).toEqual({ linear: mapping });
});
