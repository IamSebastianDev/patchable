import { grundtonBurst } from '@patchable/modules';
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

test.each([
  { count: 1, rate: 1, width: 0.001 },
  { count: 4, rate: 10, width: 0.01 },
  { count: 16, rate: 100, width: 0.1 },
])(
  'keeps Burst settings $count/$rate/$width and six cables, releasing the manual pad',
  (settings) => {
    const rack = createRack({ patch: starter, openAudio });
    const id = rack.add({ spec: grundtonBurst, source: 'builtin:Grundton:Burst' });
    const burst = rack.modules().find((module) => module.id === id)!;
    Object.entries(settings).forEach(([name, value]) => burst.values[name]!.set(value));
    burst.values['hit']!.set(1);
    const connections = [
      cable('clock.slow', `${id}.trigger`),
      cable('drift.fast', `${id}.reset`),
      cable('vco.sine', `${id}.count_cv`),
      cable('hiss.white', `${id}.rate_cv`),
      cable(`${id}.pulse`, 'vca.cv_in_1'),
      cable(`${id}.active`, 'vca.cv_in_2'),
    ];
    connections.forEach(rack.plug);

    const file = patchFile({
      name: 'Burst fill',
      rack: toKept(rack.patch()),
      modules: { 'builtin:Grundton:Burst': 'Grundton:Burst' },
    });
    const read = readPatchFile(file.text)!;
    const restored = createRack({ patch: fromKept(read.rack), openAudio });
    const found = restored.patch().modules.find((module) => module.id === id)!;

    expect(found.spec).toEqual(grundtonBurst);
    expect(found.values).toEqual({ ...settings, hit: 0 });
    expect(found.choices).toBeUndefined();
    expect(restored.cables()).toEqual(rack.cables());
    expect(restored.cables()).toEqual(expect.arrayContaining(connections));
    expect(restored.patch().modules.filter((module) => module.id !== id)).toEqual(
      rack.patch().modules.filter((module) => module.id !== id),
    );
  },
);
