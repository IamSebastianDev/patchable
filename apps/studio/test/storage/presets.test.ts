import { expect, test } from 'vitest';
import { createPresets } from '../../src/storage/create-presets.js';
import { memoryDatabase } from '../fixtures/memory-database.js';

test('keeps personal presets across reloads, with independent module identities', async () => {
  const database = memoryDatabase();
  const library = createPresets(database);
  await library.save({ moduleId: 'maker:osc', name: '  Bass  ', values: { tune: 110, wave: 1 } });
  await library.save({ moduleId: 'maker:filter', name: 'Bright', values: { cutoff: 2000 } });
  const reloaded = createPresets(database);
  await reloaded.ready;
  expect(
    reloaded.presets().map(({ moduleId, name, values }) => ({ moduleId, name, values })),
  ).toEqual([
    { moduleId: 'maker:osc', name: 'Bass', values: { tune: 110, wave: 1 } },
    { moduleId: 'maker:filter', name: 'Bright', values: { cutoff: 2000 } },
  ]);
  const { id } = reloaded.presets()[0]!;
  await reloaded.rename(id, 'Low');
  const renamed = createPresets(database);
  await renamed.ready;
  expect(renamed.presets().find((preset) => preset.id === id)?.name).toBe('Low');
  await renamed.remove(id);
  const deleted = createPresets(database);
  await deleted.ready;
  expect(deleted.presets().map(({ name }) => name)).toEqual(['Bright']);
  expect(await database.all('modules')).toEqual([]);
  expect(await database.all('patches')).toEqual([]);
});

test('leaves unreadable stored presets alone and refuses invalid new settings', async () => {
  const database = memoryDatabase();
  await database.put('presets', { id: 'broken', name: 'Broken' } as { id: string });
  const library = createPresets(database);
  await library.ready;
  expect(library.presets()).toEqual([]);
  expect(await database.get('presets', 'broken')).toBeTruthy();
  await expect(library.save({ moduleId: 'osc', name: ' ', values: {} })).rejects.toThrow(
    /Invalid length/,
  );
  await expect(
    library.save({ moduleId: 'osc', name: 'Bad', values: { tune: Infinity } }),
  ).rejects.toThrow(/finite/);
});
