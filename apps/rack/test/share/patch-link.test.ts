import { expect, test } from 'vitest';
import { LINK, patchLink } from '../../src/share/patch-link.js';
import { unpackText } from '../../src/share/unpack-text.js';

const rack = { screws: 'knurled' as const, modules: [], cables: [] };

/** What a link holds, read back. */
const opened = async (url: string) =>
  JSON.parse((await unpackText(url.slice(url.indexOf(LINK) + LINK.length)))!);

test('holds the patch after the #, naming its modules without carrying them', async () => {
  const modules = { 'builtin:Grundton Amp': 'Grundton Amp', mine: 'Drone Box' };

  const url = await patchLink({ origin: 'https://patch.test', name: 'Drone', rack, modules });

  expect(url).toMatch(/^https:\/\/patch\.test\/#patch=[\w-]+$/);
  const patch = await opened(url);
  expect([patch.name, patch.rack, patch.modules]).toEqual(['Drone', rack, modules]);
});

test('gives nothing for a link that did not arrive whole', async () => {
  expect(await unpackText('not a patch!')).toBeUndefined();
  expect(await unpackText('AAAA')).toBeUndefined();
});
