import { grundtonLogic } from '@patchable/modules';
import { createRack } from '@patchable/rack';
import { expect, test } from 'vitest';
import { cable } from '../../src/patch/cable.js';
import { starter } from '../../src/patch/starter.js';
import { fromKept } from '../../src/state/from-kept.js';
import { toKept } from '../../src/state/to-kept.js';
import { patchFile, readPatchFile } from '../../src/storage/patch-file.js';

const openAudio = () => ({
  context: new OfflineAudioContext(2, 48_000, 48_000),
  close: () => undefined,
});

test('keeps all eight Logic connections in a patch file alongside existing modules', () => {
  const rack = createRack({ patch: starter, openAudio });
  const id = rack.add({ spec: grundtonLogic, source: 'builtin:Grundton Logic' });
  const connections = [
    cable('clock.slow', `${id}.a`),
    cable('drift.slow', `${id}.b`),
    cable(`${id}.and`, 'vca.cv_in_1'),
    cable(`${id}.nand`, 'vca.cv_in_2'),
    cable(`${id}.or`, 'vco.fm_in'),
    cable(`${id}.nor`, 'filter.cv'),
    cable(`${id}.xor`, 'vco.voct'),
    cable(`${id}.xnor`, 'filter.in'),
  ];
  connections.forEach(rack.plug);

  const file = patchFile({
    name: 'Logic rhythm',
    rack: toKept(rack.patch()),
    modules: { 'builtin:Grundton Logic': 'Grundton Logic' },
  });
  const read = readPatchFile(file.text)!;
  const restored = createRack({ patch: fromKept(read.rack), openAudio });
  const logic = restored.modules().find((module) => module.id === id)!;

  expect(logic.spec).toEqual(grundtonLogic);
  expect(logic.values).toEqual({});
  expect(restored.cables()).toEqual(rack.cables());
  expect(restored.cables()).toEqual(expect.arrayContaining(connections));
  // The existing patch's modules and values still resolve alongside the new utility.
  expect(restored.patch()).toEqual(rack.patch());
});
