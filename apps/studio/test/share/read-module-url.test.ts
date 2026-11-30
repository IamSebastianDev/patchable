import { grundtonOscillator } from '@patchable/modules';
import { afterEach, expect, test, vi } from 'vitest';
import { readModuleUrl } from '../../src/share/read-module-url.js';

const address = 'https://modules.test/my-oscillator.json';

afterEach(() => vi.restoreAllMocks());

test('reads a module from elsewhere without sending credentials', async () => {
  const spec = { ...grundtonOscillator, name: 'An external oscillator' };
  const fetched = vi.spyOn(window, 'fetch').mockResolvedValue(new Response(JSON.stringify(spec)));
  const { signal } = new AbortController();

  const read = await readModuleUrl(address, signal);

  expect(read.spec?.name).toBe(spec.name);
  expect(fetched).toHaveBeenCalledWith(new URL(address), { credentials: 'omit', signal });
});

test('refuses JSON that is not a module', async () => {
  vi.spyOn(window, 'fetch').mockResolvedValue(new Response('{}'));

  const read = await readModuleUrl(address);

  expect(read.spec).toBeUndefined();
  expect(read.message).not.toBe('');
});

test('refuses broken JSON', async () => {
  vi.spyOn(window, 'fetch').mockResolvedValue(new Response('not JSON'));

  const read = await readModuleUrl(address);

  expect(read.spec).toBeUndefined();
  expect(read.message).toContain('not JSON');
});

test('reports failed downloads, including network and CORS errors', async () => {
  const fetched = vi.spyOn(window, 'fetch');
  fetched.mockResolvedValueOnce(new Response('Not found', { status: 404 }));
  fetched.mockRejectedValueOnce(new TypeError('Failed to fetch'));

  const reads = await Promise.all(
    [1, 2].map((attempt) => readModuleUrl(`${address}?attempt=${attempt}`)),
  );
  const refused = {
    spec: undefined,
    message: 'The module could not be downloaded from that address.',
  };

  expect(reads).toEqual([refused, refused]);
});

test.each(['/module.json', 'data:application/json,{}', 'file:///module.json', ''])(
  'refuses an address that is not absolute HTTP or HTTPS: %s',
  async (url) => {
    const fetched = vi.spyOn(window, 'fetch');
    expect((await readModuleUrl(url)).spec).toBeUndefined();

    expect(fetched).not.toHaveBeenCalled();
  },
);
