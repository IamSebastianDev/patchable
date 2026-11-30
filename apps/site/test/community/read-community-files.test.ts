import { beforeEach, expect, test, vi } from 'vitest';
import { readCommunityFiles } from '../../src/read-community-files';

const directory = vi.hoisted(() => ({ names: [] as string[], text: '{}' }));
vi.mock('node:fs', () => ({
  readdirSync: () => directory.names,
  readFileSync: () => directory.text,
}));

beforeEach(() => {
  directory.names = [];
  directory.text = '{}';
});

test('reads JSON in stable order, ignoring the directory README', () => {
  directory.names = ['second.json', 'README.md', 'first.json'];

  expect(readCommunityFiles('modules')).toEqual([
    { name: 'first.json', text: '{}' },
    { name: 'second.json', text: '{}' },
  ]);
});

test('accepts exported patch filenames', () => {
  directory.names = ['my-patch.patch.json'];

  expect(readCommunityFiles('patches')).toEqual([{ name: 'my-patch.patch.json', text: '{}' }]);
});

test.each(['My Module.json', 'my#module.json', 'my-module.patch.json'])(
  'refuses a module filename that cannot be a catalog address: %s',
  (name) => {
    directory.names = [name];

    expect(() => readCommunityFiles('modules')).toThrow('Invalid community modules filename');
  },
);

test('requires patch exports to use .patch.json', () => {
  directory.names = ['my-patch.json'];

  expect(() => readCommunityFiles('patches')).toThrow('Invalid community patches filename');
});
