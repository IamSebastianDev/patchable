import { afterEach, expect, test, vi } from 'vitest';
import { oscillator } from '@repository/fixtures';
import { grain } from '@grainular/grains';
import type { SavedPatch } from '../../src/rack/patch-files.js';
import { mountRack } from '../fixtures/mount-rack.js';

const patch: SavedPatch = {
  id: 'drone',
  name: 'Evening drone',
  description: 'A slow texture.',
  rack: {
    screws: 'slit',
    modules: [
      { id: 'one', source: 'vco', values: {} },
      { id: 'two', source: 'vco', values: {} },
    ],
    cables: [],
  },
  modules: [{ source: 'vco', name: 'Oscillator', count: 2, spec: oscillator }],
};
const press = async (selector: string) => {
  await vi.waitUntil(() => document.querySelector(selector));
  document.querySelector<HTMLElement>(selector)!.click();
};
const search = (value: string) => {
  const input = document.querySelector<HTMLInputElement>('[data-part="patch-search"]')!;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

afterEach(async () => {
  document.querySelector('dialog')?.close();
  await vi.waitUntil(() => !document.querySelector('dialog'));
});

test('selects without opening, searches module names, and opens explicitly', async () => {
  const { find, memory } = mountRack();
  memory.patches.set([patch]);
  find('[data-part="open-patch"]').click();
  await press('[data-pick-patch="Evening drone"]');
  expect(memory.opened).toEqual([]);
  expect(document.querySelector('[data-part="patch-modules"]')?.textContent).toContain(
    'Oscillator ×2',
  );
  expect(document.querySelector('[data-part="patch-preview"]')).toBeNull();
  expect(document.querySelector('[data-part="patch-sidecar"] [data-open]')).toBeNull();
  expect(document.querySelector('[data-part="patch-sidecar"]')?.textContent).not.toContain(
    'Evening drone',
  );
  expect(document.querySelector('table tbody tr .patch-browser-count')?.textContent?.trim()).toBe(
    '2',
  );

  search('oscillator');
  await expect.poll(() => document.querySelectorAll('[data-pick-patch]').length).toBe(1);
  search('absent');
  await expect.poll(() => document.querySelectorAll('[data-pick-patch]').length).toBe(0);
  search('evening');
  await press('[data-patch-list="local"] [data-open="Evening drone"]');
  await expect.poll(() => memory.opened).toEqual(['drone']);
});

test('favorites filter both lists and never offers to rename a community original', async () => {
  const { find, memory } = mountRack();
  memory.patches.set([patch, { ...patch, id: 'community:sky', name: 'Sky', community: true }]);
  find('[data-part="open-patch"]').click();
  await press('[data-pick-patch="Evening drone"]');
  expect(document.querySelector('[data-pick-patch="Sky"]')).toBeNull();
  await press('[data-patch-tab="community"]');
  await expect.poll(() => document.querySelector('[data-pick-patch="Evening drone"]')).toBeNull();
  await expect.poll(() => document.querySelector('[data-part="patch-modules"]')).toBeNull();
  await press('[data-favorite="Sky"]');
  await press('[data-part="patch-favorites"]');
  await expect.poll(() => document.querySelectorAll('[data-pick-patch]').length).toBe(1);
  expect(
    document.querySelector('[data-patch-list="community"] [data-pick-patch]')?.textContent,
  ).toContain('Sky');
  expect(document.querySelector('[data-rename="Sky"]')).toBeNull();
  expect(document.querySelector('[data-delete="Sky"]')).toBeNull();
});

test('shows missing modules and downloads only when explicitly asked', async () => {
  const downloaded: string[] = [];
  const { find, memory } = mountRack({
    onDownloadModule: async (address) => {
      downloaded.push(address);
    },
  });
  memory.patches.set([
    {
      ...patch,
      modules: [
        {
          source: 'vco',
          name: 'Missing voice',
          count: 2,
          download: 'https://patchable.cv/downloads/voice.json',
        },
      ],
    },
  ]);
  find('[data-part="open-patch"]').click();
  await press('[data-pick-patch="Evening drone"]');
  expect(downloaded).toEqual([]);
  expect(document.querySelector('[data-missing="true"]')?.textContent).toContain(
    'Not in your library',
  );
  await press('[data-download-module="Missing voice"]');
  expect(downloaded).toEqual(['https://patchable.cv/downloads/voice.json']);
  expect(memory.opened).toEqual([]);
});

test('catalog failures stay in the community tab and leave local patches available', async () => {
  const { find, memory } = mountRack({
    onBrowse: async () => {
      throw new Error('Offline');
    },
  });
  memory.patches.set([patch]);
  find('[data-part="open-patch"]').click();
  await press('[data-patch-tab="community"]');
  await expect
    .poll(() => document.querySelector('[data-part="patch-browser-error"]')?.textContent)
    .toContain('Offline');
  await press('[data-patch-tab="local"]');
  await expect
    .poll(() => document.querySelector<HTMLElement>('[data-part="patch-browser-error"]')?.hidden)
    .toBe(true);
  await press('[data-patch-list="local"] [data-open]');
  await expect.poll(() => memory.opened).toEqual(['drone']);
});

test('renaming and deleting a selected local patch updates the browser without opening it', async () => {
  const { find, memory } = mountRack();
  memory.patches.set([patch]);
  find('[data-part="open-patch"]').click();
  await press('[data-pick-patch="Evening drone"]');
  await press('[data-rename="Evening drone"]');
  await vi.waitUntil(() => document.querySelector('[data-part="patch-name"]'));
  document.querySelector<HTMLInputElement>('[data-part="patch-name"]')!.value = 'Morning drone';
  await press('[data-answer="save"]');
  await vi.waitUntil(() => document.querySelector('[data-pick-patch="Morning drone"]'));
  expect(document.querySelector('[data-pick-patch="Morning drone"]')?.textContent).toContain(
    'Morning drone',
  );
  await press('[data-delete="Morning drone"]');
  await press('[data-answer="confirm"]');
  await expect.poll(() => memory.patches()).toEqual([]);
  await expect.poll(() => document.querySelector('[data-part="patch-modules"]')).toBeNull();
  expect(memory.opened).toEqual([]);
});

test('listens explicitly without opening and stops when the browser closes', async () => {
  const listening = grain<string | undefined>(undefined);
  const { find, memory } = mountRack({
    listening,
    onListen: async (id) => listening.set(listening() === id ? undefined : id),
    onStopListening: () => listening.set(undefined),
  });
  memory.patches.set([patch]);
  find('[data-part="open-patch"]').click();
  await press('[data-pick-patch="Evening drone"]');
  expect(listening()).toBeUndefined();
  await press('[data-listen="Evening drone"]');
  expect(listening()).toBe('drone');
  expect(memory.opened).toEqual([]);
  await press('[data-listen="Evening drone"]');
  expect(listening()).toBeUndefined();
  await press('[data-listen="Evening drone"]');
  await press('[data-part="dialog-close"]');
  await expect.poll(listening).toBeUndefined();
});

test('missing definitions prevent listening without downloading them', async () => {
  const played: string[] = [];
  const { find, memory } = mountRack({
    onListen: async (id) => {
      played.push(id);
    },
  });
  memory.patches.set([{ ...patch, modules: [{ source: 'vco', name: 'Missing voice', count: 2 }] }]);
  find('[data-part="open-patch"]').click();
  await press('[data-pick-patch="Evening drone"]');
  expect(document.querySelector<HTMLButtonElement>('[data-listen]')?.disabled).toBe(true);
  expect(document.querySelector('[data-part="patch-modules"]')?.textContent).toContain(
    'Download unavailable',
  );
  expect(document.querySelector('[data-download-module]')).toBeNull();
  expect(played).toEqual([]);
});
