import { grundtonComparator } from '@patchable/modules';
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

test.each([-0.5, 0, 0.5])(
  'keeps Comparator threshold %s and all four cables in a patch file',
  (threshold) => {
    const rack = createRack({ patch: starter, openAudio });
    const id = rack.add({ spec: grundtonComparator, source: 'builtin:Grundton Comparator' });
    rack
      .modules()
      .find((module) => module.id === id)!
      .values['threshold']!.set(threshold);
    const connections = [
      cable('clock.slow', `${id}.in`),
      cable('drift.slow', `${id}.cv`),
      cable(`${id}.gate`, 'vca.cv_in_1'),
      cable(`${id}.inverse`, 'vca.cv_in_2'),
    ];
    connections.forEach(rack.plug);

    const file = patchFile({
      name: 'Comparator rhythm',
      rack: toKept(rack.patch()),
      modules: { 'builtin:Grundton Comparator': 'Grundton Comparator' },
    });
    const read = readPatchFile(file.text)!;
    const restored = createRack({ patch: fromKept(read.rack), openAudio });
    const comparator = restored.modules().find((module) => module.id === id)!;

    expect(comparator.spec).toEqual(grundtonComparator);
    expect(comparator.values['threshold']!()).toBe(threshold);
    expect(restored.cables()).toEqual(expect.arrayContaining(connections));
    expect(restored.patch()).toEqual(rack.patch());
  },
);
