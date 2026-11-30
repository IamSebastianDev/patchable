import { grundtonOscillator } from '@patchable/modules';
import { beforeEach, expect, test, vi } from 'vitest';
import { readCommunityFiles } from '../../src/read-community-files';
import { readCommunityPatches } from '../../src/read-community-patches';

vi.mock('../../src/read-community-files', () => ({
  readCommunityFiles: vi.fn<typeof readCommunityFiles>(),
}));

const patch = {
  patchable: 'patch',
  version: 2,
  name: 'Community patch',
  rack: {
    screws: 'knurled',
    modules: [{ id: 'osc', source: 'builtin:Grundton Oscillator', values: {} }],
    cables: [],
  },
  modules: { 'builtin:Grundton Oscillator': grundtonOscillator.name },
};

beforeEach(() => vi.mocked(readCommunityFiles).mockReturnValue([]));

test('keeps a valid Studio patch file downloadable as exported', () => {
  const file = { name: 'community-patch.patch.json', text: JSON.stringify(patch) };
  vi.mocked(readCommunityFiles).mockImplementation((collection) =>
    collection === 'patches' ? [file] : [],
  );

  expect(readCommunityPatches()).toEqual([file]);
});

test('refuses JSON that is not a supported patch export', () => {
  vi.mocked(readCommunityFiles).mockImplementation((collection) =>
    collection === 'patches' ? [{ name: 'bad.patch.json', text: '{}' }] : [],
  );

  expect(readCommunityPatches).toThrow(/Invalid/);
});

test('requires contributed patches to name modules available in the catalog', () => {
  const text = JSON.stringify({ ...patch, modules: { unknown: 'Missing module' } });
  vi.mocked(readCommunityFiles).mockImplementation((collection) =>
    collection === 'patches' ? [{ name: 'missing.patch.json', text }] : [],
  );

  expect(readCommunityPatches).toThrow('unknown modules: Missing module');
});
