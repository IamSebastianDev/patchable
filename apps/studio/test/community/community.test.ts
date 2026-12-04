import { afterEach, expect, test, vi } from 'vitest';
import { grundtonOscillator } from '@patchable/modules';
import { createCommunity } from '../../src/community/create-community.js';
import { createCommunityOpener } from '../../src/community/create-community-opener.js';
import { patchModules } from '../../src/community/patch-modules.js';
import { createPatches } from '../../src/storage/create-patches.js';
import { createPatchFavorites } from '../../src/storage/create-patch-favorites.js';
import { memoryDatabase } from '../fixtures/memory-database.js';

const rack = {
  screws: 'slit' as const,
  modules: [{ id: 'voice', source: 'elsewhere', values: { tune: 123 } }],
  cables: [],
};
const patch = {
  patchable: 'patch',
  version: 3,
  name: 'Sky',
  creator: 'A musician',
  tags: ['texture'],
  rack,
  modules: { elsewhere: grundtonOscillator.id },
};
const catalog = {
  patches: [{ ...patch, file: 'sky.patch.json' }],
  modules: [{ id: grundtonOscillator.id, name: 'Oscillator', file: 'oscillator.json' }],
};

afterEach(() => vi.unstubAllGlobals());

test('opening keeps one local copy with unresolved dependencies, preserves edits, and fetches no modules', async () => {
  const patches = createPatches(memoryDatabase());
  await patches.ready;
  const request = vi.fn<(address: URL) => Promise<Response>>(
    async () => new Response(JSON.stringify(patch)),
  );
  vi.stubGlobal('fetch', request);
  const open = createCommunityOpener({
    patches,
    origin: 'https://patchable.cv',
    takeSounds: async () => undefined,
  });
  const id = await open('sky.patch.json');
  await patches.save({ id, name: 'My sky', rack });
  expect(await open('sky.patch.json')).toBe(id);
  expect(request).toHaveBeenCalledTimes(1);
  expect(request.mock.calls[0]?.[0].href).toBe(
    'https://patchable.cv/downloads/patches/sky.patch.json',
  );
  expect(patches.patches()).toHaveLength(1);
  expect(patches.patches()[0]).toMatchObject({
    name: 'My sky',
    creator: 'A musician',
    tags: ['texture'],
    rack,
    modules: patch.modules,
  });
});

test('a failed community download leaves the local library unchanged', async () => {
  const patches = createPatches(memoryDatabase());
  await patches.ready;
  vi.stubGlobal('fetch', async () => new Response('unavailable', { status: 503 }));
  const open = createCommunityOpener({
    patches,
    origin: 'https://patchable.cv',
    takeSounds: async () => undefined,
  });
  await expect(open('sky.patch.json')).rejects.toThrow('could not be downloaded');
  expect(patches.patches()).toEqual([]);
});

test('the published catalog is validated and cached for a later offline visit', async () => {
  const database = memoryDatabase();
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(catalog)));
  const first = createCommunity({ database, origin: 'https://patchable.cv' });
  await first.load();
  const later = createCommunity({ database, origin: 'https://patchable.cv' });
  await later.ready;
  expect(later.catalog()).toEqual(first.catalog());
  vi.stubGlobal('fetch', async () => new Response('{}', { status: 503 }));
  await expect(later.load()).rejects.toThrow('could not be loaded');
  expect(later.catalog().patches[0]?.name).toBe('Sky');
});

test('favorites survive a new storage instance', async () => {
  const database = memoryDatabase();
  const first = createPatchFavorites(database);
  await first.toggle('community:sky.patch.json');
  const later = createPatchFavorites(database);
  await later.ready;
  expect(later.ids()).toEqual(['community:sky.patch.json']);
});

test('module availability updates from the local library without fetching', () => {
  const options = {
    rack,
    names: patch.modules,
    published: catalog.modules,
    origin: 'https://patchable.cv',
  };
  expect(patchModules({ ...options, here: [] })[0]).toMatchObject({
    spec: undefined,
    download: 'https://patchable.cv/downloads/oscillator.json',
  });
  expect(
    patchModules({ ...options, here: [{ source: 'local-id', spec: grundtonOscillator }] })[0]?.spec,
  ).toBe(grundtonOscillator);
});

test('a legacy built-in reference stays missing when the patch resolver cannot open it', () => {
  const source = 'builtin:old-name';
  const modules = patchModules({
    rack: { ...rack, modules: [{ id: 'one', source, values: {} }] },
    names: { [source]: grundtonOscillator.id },
    here: [{ source: 'builtin:Grundton:Oscillator', spec: grundtonOscillator }],
    published: catalog.modules,
    origin: 'https://patchable.cv',
  });
  expect(modules[0]?.spec).toBeUndefined();
});
