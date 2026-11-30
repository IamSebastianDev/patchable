import { grundtonAmp } from '@patchable/modules';
import { expect, test } from 'vitest';
import { LINK, patchLink } from '../../src/share/patch-link.js';
import { unpackText } from '../../src/share/unpack-text.js';

const rack = { screws: 'knurled' as const, modules: [], cables: [] };

/** What a link holds, read back. */
const opened = async (url: string) =>
  JSON.parse((await unpackText(url.slice(url.indexOf(LINK) + LINK.length)))!);

test('holds the patch after the #, carrying only modules that are not built in', async () => {
  const modules = { 'builtin:Grundton Amp': grundtonAmp, mine: grundtonAmp };

  const url = await patchLink({ origin: 'https://patch.test', name: 'Drone', rack, modules });

  expect(url).toMatch(/^https:\/\/patch\.test\/#patch=[\w-]+$/);
  const patch = await opened(url);
  expect([patch.name, patch.rack, Object.keys(patch.modules)]).toEqual(['Drone', rack, ['mine']]);
});

test('gives nothing for a link that did not arrive whole', async () => {
  expect(await unpackText('not a patch!')).toBeUndefined();
  expect(await unpackText('AAAA')).toBeUndefined();
});
