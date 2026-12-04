import { beforeEach, expect, test, vi } from 'vitest';
import { grundtonOscillator } from '@patchable/modules';
import { patchCatalog } from '../../src/patch-catalog';
import { readCommunityFiles } from '../../src/read-community-files';

vi.mock('../../src/read-community-files', () => ({
  readCommunityFiles: vi.fn<typeof readCommunityFiles>(),
}));

beforeEach(() => vi.mocked(readCommunityFiles).mockReturnValue([]));

test('publishes names, layouts and module downloads without carrying sounds', () => {
  const patch = {
    patchable: 'patch',
    version: 3,
    name: 'A texture',
    description: 'Move the filter.',
    tags: ['texture'],
    rack: { screws: 'slit', modules: [{ id: 'one', source: 'vco', values: {} }], cables: [] },
    modules: { vco: grundtonOscillator.id },
    sounds: { field: { name: 'Field', rate: 48000, data: 'AAAA' } },
  };
  vi.mocked(readCommunityFiles).mockImplementation((collection) =>
    collection === 'patches' ? [{ name: 'texture.patch.json', text: JSON.stringify(patch) }] : [],
  );
  const catalog = patchCatalog();
  expect(catalog.patches).toEqual([
    {
      name: patch.name,
      description: patch.description,
      tags: patch.tags,
      rack: patch.rack,
      modules: patch.modules,
      file: 'texture.patch.json',
    },
  ]);
  expect(catalog.modules.find(({ id }) => id === grundtonOscillator.id)?.file).toBe(
    'grundton-oscillator.json',
  );
  expect(JSON.stringify(catalog)).not.toContain('AAAA');
});

test('a patch needs no additional metadata to be browsable', () => {
  const patch = {
    patchable: 'patch',
    version: 3,
    name: 'Simple',
    rack: { screws: 'slit', modules: [], cables: [] },
    modules: {},
  };
  vi.mocked(readCommunityFiles).mockImplementation((collection) =>
    collection === 'patches' ? [{ name: 'simple.patch.json', text: JSON.stringify(patch) }] : [],
  );
  expect(patchCatalog().patches[0]?.name).toBe('Simple');
});
