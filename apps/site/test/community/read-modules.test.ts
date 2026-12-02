import { grundtonOscillator } from '@patchable/modules';
import { beforeEach, expect, test, vi } from 'vitest';
import { readCommunityFiles } from '../../src/read-community-files';
import { readModules } from '../../src/read-modules';

vi.mock('../../src/read-community-files', () => ({
  readCommunityFiles: vi.fn<typeof readCommunityFiles>(),
}));

beforeEach(() => vi.mocked(readCommunityFiles).mockReturnValue([]));

test('includes an exported community module and its original JSON download', () => {
  const spec = {
    ...grundtonOscillator,
    id: 'A contributor:Community Oscillator',
    name: 'Community Oscillator',
    creator: 'A contributor',
  };
  const file = { name: 'community-oscillator.json', text: JSON.stringify(spec) };
  vi.mocked(readCommunityFiles).mockReturnValue([file]);

  const module = readModules().find(({ slug }) => slug === 'community-oscillator');

  expect(module?.spec.name).toBe(spec.name);
  expect(module?.contributed).toBe(true);
  expect(module?.file).toEqual(file);
});

test('uses module identities to distinguish built-ins with the same name', () => {
  const modules = readModules();
  expect(modules.find(({ slug }) => slug === '1u-mult')?.spec.id).toBe('1U:MULT');
  expect(modules.find(({ slug }) => slug === 'tny-mult')?.spec.id).toBe('TNY:MULT');
  expect(modules.find(({ slug }) => slug === 'nada-instruments-chimes')?.spec.name).toBe('Chimes');
});

test('refuses module JSON that introduces unsupported UI fields', () => {
  const text = JSON.stringify({ ...grundtonOscillator, name: 'Custom UI', css: 'body {}' });
  vi.mocked(readCommunityFiles).mockReturnValue([{ name: 'custom-ui.json', text }]);

  expect(readModules).toThrow('custom-ui.json');
});

test('refuses names already in the catalog even under a different filename', () => {
  vi.mocked(readCommunityFiles).mockReturnValue([
    { name: 'another-filename.json', text: JSON.stringify(grundtonOscillator) },
  ]);

  expect(readModules).toThrow(`Duplicate module name: ${grundtonOscillator.name}`);
});

test('refuses a filename that would replace an existing module page', () => {
  const text = JSON.stringify({ ...grundtonOscillator, name: 'Different Oscillator' });
  vi.mocked(readCommunityFiles).mockReturnValue([{ name: 'grundton-oscillator.json', text }]);

  expect(readModules).toThrow('Duplicate site module slug: grundton-oscillator');
});
