import { navigate } from '@grainular/router';
import { grundtonOscillator, tnyMult } from '@patchable/modules';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { editor } from '../../src/state/editor.js';
import { library } from '../../src/state/library.js';
import { openModuleLink } from '../../src/state/open-module-link.js';
import { saveModule } from '../../src/state/save-module.js';

vi.mock('@grainular/router', async (original) => ({
  ...(await original<typeof import('@grainular/router')>()),
  navigate: vi.fn<typeof navigate>(),
}));

const address = 'https://modules.test/oscillator.json';
const external = { ...grundtonOscillator, name: 'Outside the collection' };
const ownedId = 'owned-module-link-test';
const duplicateId = 'duplicate-module-link-test';
const answer = async (choice: string) => {
  const selector = `dialog:not(:has([data-part="loading"])) [data-answer="${choice}"]`;
  await vi.waitUntil(() => document.querySelector(selector));
  document.querySelector<HTMLButtonElement>(selector)!.click();
};

beforeEach(() => {
  editor.start(grundtonOscillator);
  vi.mocked(navigate).mockClear();
  vi.spyOn(window, 'fetch').mockResolvedValue(new Response(JSON.stringify(external)));
});

afterEach(async () => {
  vi.restoreAllMocks();
  await Promise.all([ownedId, duplicateId].map((id) => library.remove(id)));
});

test('opens the saved library entry when the linked module is already owned', async () => {
  await library.save({ id: ownedId, spec: external });
  const before = library.modules();

  await openModuleLink(address);

  expect(editor.spec().name).toBe(external.name);
  expect(editor.saved().id).toBe(ownedId);
  expect(library.modules()).toEqual(before);
  expect(navigate).toHaveBeenCalledWith('/workshop');
  expect(document.querySelector('[data-part="loading"]')).toBeNull();
});

test('shows loading feedback while downloading, and aborts without replacing unsaved work', async () => {
  editor.model().name.set('Work in progress');
  const before = editor.model();
  const downloaded = Promise.withResolvers<Response>();
  vi.mocked(window.fetch).mockImplementationOnce((_url, options) => {
    options?.signal?.addEventListener('abort', () =>
      downloaded.reject(new DOMException('Aborted', 'AbortError')),
    );
    return downloaded.promise;
  });

  const opening = openModuleLink(address);
  await vi.waitUntil(() => document.querySelector('dialog[open] [data-part="loading"]'));
  expect(document.querySelector('[data-part="loading"]')!.textContent).toContain(
    'Downloading the module and preparing it for the Workshop.',
  );
  document
    .querySelector<HTMLButtonElement>('[data-part="loading"] [data-answer="cancel"]')!
    .click();
  await opening;

  const signal = vi.mocked(window.fetch).mock.calls.at(-1)?.[1]?.signal;
  expect(signal?.aborted).toBe(true);
  expect(editor.model()).toBe(before);
  expect(editor.unsaved()).toBe(true);
  expect(navigate).not.toHaveBeenCalled();
  expect(document.querySelector('dialog[open]')).toBeNull();
});

test('ignores a download that finishes after the loading dialog was cancelled', async () => {
  const before = editor.model();
  const downloaded = Promise.withResolvers<Response>();
  vi.mocked(window.fetch).mockReturnValueOnce(downloaded.promise);
  const opening = openModuleLink(address);
  await vi.waitUntil(() => document.querySelector('dialog[open] [data-part="loading"]'));

  document.querySelector<HTMLButtonElement>('[data-part="dialog-close"]')!.click();
  downloaded.resolve(new Response(JSON.stringify(external)));
  await opening;

  expect(editor.model()).toBe(before);
  expect(navigate).not.toHaveBeenCalled();
  expect(document.querySelector('dialog[open]')).toBeNull();
});

test('keeps the loading dialog open until the response body has finished downloading', async () => {
  const body = new TransformStream<Uint8Array, Uint8Array>();
  const writer = body.writable.getWriter();
  vi.mocked(window.fetch).mockResolvedValueOnce(new Response(body.readable));
  const opening = openModuleLink(address);
  await vi.waitUntil(() => document.querySelector('dialog[open] [data-part="loading"]'));

  expect(navigate).not.toHaveBeenCalled();
  await writer.write(new TextEncoder().encode(JSON.stringify(external)));
  await writer.close();
  await opening;

  expect(editor.spec().name).toBe(external.name);
  expect(document.querySelector('[data-part="loading"]')).toBeNull();
});

test('prefers the already open owned entry and keeps its unsaved edits intact', async () => {
  await library.save({ id: duplicateId, spec: external });
  await library.save({ id: ownedId, spec: external });
  editor.start(external, ownedId);
  editor.model().name.set('Work in progress');
  const before = editor.model();

  await openModuleLink(address);

  expect(editor.model()).toBe(before);
  expect(editor.spec().name).toBe('Work in progress');
  expect(editor.unsaved()).toBe(true);
  expect(document.querySelector('dialog[open]')).toBeNull();
  expect(navigate).toHaveBeenCalledWith('/workshop');
});

test('recognizes a module after it has been opened and saved by the Workshop', async () => {
  editor.start(tnyMult, ownedId);
  await saveModule();
  editor.start(grundtonOscillator);
  vi.mocked(window.fetch).mockResolvedValue(new Response(JSON.stringify(tnyMult)));

  await openModuleLink(address);

  expect(editor.spec().name).toBe(tnyMult.name);
  expect(editor.saved().id).toBe(ownedId);
});

test('recognizes the same definition with a different JSON property order', async () => {
  await library.save({ id: ownedId, spec: external });
  const { controls, nodes, wires, ...about } = external;
  const reordered = {
    wires,
    nodes,
    controls: controls.map((control) => Object.fromEntries(Object.entries(control).toReversed())),
    ...about,
  };
  vi.mocked(window.fetch).mockResolvedValue(new Response(JSON.stringify(reordered)));

  await openModuleLink(address);

  expect(editor.saved().id).toBe(ownedId);
});

test('opens the linked version as a copy when the owned definition has changed', async () => {
  const edited = { ...external, description: 'My edited version' };
  await library.save({ id: ownedId, spec: edited });
  const before = library.modules();

  await openModuleLink(address);

  expect(editor.spec().description).toBe(external.description);
  expect(editor.saved().id).toBeUndefined();
  expect(library.modules()).toEqual(before);
});

test('saves back to the owned entry after opening it through a link', async () => {
  await library.save({ id: ownedId, spec: external });
  const before = library.modules().map(({ id }) => id);

  await openModuleLink(address);
  editor.model().description.set('My revised oscillator');
  await saveModule();

  expect(library.modules().map(({ id }) => id)).toEqual(before);
  expect(library.modules().find(({ id }) => id === ownedId)?.spec.description).toBe(
    'My revised oscillator',
  );
  expect(editor.saved().id).toBe(ownedId);
  expect(editor.unsaved()).toBe(false);
});

test("does not open a different creator's module with the same name", async () => {
  await library.save({ id: ownedId, spec: { ...external, creator: 'Someone else' } });

  await openModuleLink(address);

  expect(editor.spec().creator).toBe(external.creator);
  expect(editor.saved().id).toBeUndefined();
});

test('opens a copy without requiring or changing a personal library entry', async () => {
  const before = library.modules();

  await openModuleLink(address);

  expect(editor.spec().name).toBe(external.name);
  expect(editor.saved().id).toBeUndefined();
  expect(library.modules()).toEqual(before);
  expect(navigate).toHaveBeenCalledWith('/workshop');
});

test('keeps unsaved work when opening the link is cancelled', async () => {
  editor.model().name.set('Work in progress');
  const opening = openModuleLink(address);

  await answer('cancel');
  await opening;

  expect(editor.spec().name).toBe('Work in progress');
  expect(editor.unsaved()).toBe(true);
  expect(navigate).not.toHaveBeenCalled();
});

test('opens the linked copy after unsaved changes are explicitly discarded', async () => {
  editor.model().name.set('Work in progress');
  const opening = openModuleLink(address);

  await answer('leave');
  await opening;

  expect(editor.spec().name).toBe(external.name);
  expect(navigate).toHaveBeenCalledWith('/workshop');
});

test('refuses an invalid link without replacing the module', async () => {
  vi.mocked(window.fetch).mockResolvedValue(new Response('{}'));
  const before = editor.model();
  const opening = openModuleLink(address);

  await answer('ok');
  await opening;

  expect(editor.model()).toBe(before);
  expect(navigate).not.toHaveBeenCalled();
});

test('asks before bringing in unfamiliar firmware, and keeps work if declined', async () => {
  const coded = {
    id: 'Test:External firmware',
    creator: 'Test',
    name: 'External firmware',
    controls: [],
    nodes: [{ id: 'dsp', type: 'firmware', code: 'out[0] = 0.123456789;' }],
    wires: [],
  };
  vi.mocked(window.fetch).mockResolvedValue(new Response(JSON.stringify(coded)));
  const before = editor.model();
  const opening = openModuleLink(address);

  await vi.waitUntil(() => document.querySelector('[data-part="brought-code"]'));
  expect(document.querySelector('[data-part="loading"]')).toBeNull();
  document.querySelector<HTMLButtonElement>('[data-part="dialog-close"]')!.click();
  await opening;

  expect(editor.model()).toBe(before);
  expect(navigate).not.toHaveBeenCalled();
});
