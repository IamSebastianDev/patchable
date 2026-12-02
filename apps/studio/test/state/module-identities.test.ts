import { grundtonOscillator, oneUMult, tnyMult } from '@patchable/modules';
import { expect, test } from 'vitest';
import { fromKept } from '../../src/state/from-kept.js';
import { patchFile, readPatchFile } from '../../src/storage/patch-file.js';

test('opens old patches without their modules and keeps equal names distinct in version 3', () => {
  const rack = {
    screws: 'knurled' as const,
    cables: [],
    modules: [
      { id: 'osc', source: 'builtin:Grundton Oscillator', values: {} },
      { id: 'one', source: 'builtin:1U MULT', values: {} },
      { id: 'tiny', source: 'builtin:TNY MULT', values: {} },
    ],
  };
  const old = JSON.stringify({ patchable: 'patch', version: 2, name: 'Old', rack, modules: {} });
  const restored = fromKept(readPatchFile(old)!.rack);
  expect(restored.modules).toEqual([]);
  const current = {
    ...rack,
    modules: [
      { ...rack.modules[0]!, source: `builtin:${grundtonOscillator.id}` },
      { ...rack.modules[1]!, source: `builtin:${oneUMult.id}` },
      { ...rack.modules[2]!, source: `builtin:${tnyMult.id}` },
    ],
  };
  const file = patchFile({ name: 'New', rack: current, modules: {} });
  expect(JSON.parse(file.text).version).toBe(3);
  expect(fromKept(readPatchFile(file.text)!.rack).modules.map(({ spec }) => spec)).toEqual([
    grundtonOscillator,
    oneUMult,
    tnyMult,
  ]);
});
