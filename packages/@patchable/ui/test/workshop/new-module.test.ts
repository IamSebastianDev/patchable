import { afterEach, expect, test, vi } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

// A catalog of previews takes a while to come and go on a busy machine.
const SLOW = { timeout: 5000 };

const dialog = () => document.querySelector('dialog');
const hosts = () => document.body.children.length;
const choose = (start: string) => {
  const selector = start === 'blank' ? '[data-start="blank"]' : `[data-pick="${start}"]`;
  document.querySelector<HTMLElement>(selector)!.click();
};

/** A mounted workshop with the new module dialog open. */
const asked = async () => {
  const workshop = mountWorkshop();
  workshop.part('new').click();
  await vi.waitUntil(() => dialog()?.open, SLOW);

  return workshop;
};

afterEach(async () => {
  dialog()?.close();
  await vi.waitUntil(() => !dialog(), SLOW);
});

test('opens a modal dialog from the plus on the rail', async () => {
  const { part } = await asked();

  expect(part('new').closest('nav')).not.toBeNull();
  expect(dialog()?.matches(':modal')).toBe(true);
});

test('starts a blank module', async () => {
  const { editor, all } = await asked();

  choose('blank');

  await expect.poll(() => editor.spec().name).toBe('Untitled');
  expect(all('[data-handle]')).toHaveLength(0);
  expect(editor.issues()).toEqual([expect.objectContaining({ path: 'creator' })]);
  editor.model().creator.set('A maker');
  expect(editor.issues()).toEqual([]);
  await expect.poll(dialog, SLOW).toBeNull();
});

test('starts from an existing module', async () => {
  const { editor, all } = await asked();

  choose('SUM');

  await expect.poll(() => editor.spec().name).toBe('SUM');
  expect(all('[data-handle]').map((node) => node.dataset['handle'])).toEqual([
    'maker_strip',
    'maker',
    'title',
    'header_rule',
    'a',
    'a_name',
    'b',
    'b_name',
    'out',
    'out_name',
  ]);
});

test.each([
  ['its close button', () => document.querySelector<HTMLElement>('[data-part="dialog-close"]')!],
  ['a click on the backdrop', () => dialog()!],
])('keeps the module when dismissed by %s', async (_, target) => {
  const { editor } = await asked();
  const before = editor.model();

  target().click();

  await expect.poll(dialog, SLOW).toBeNull();
  expect(editor.model()).toBe(before);
});

test('is dismissed by the browser closing it, as Escape does', async () => {
  const { editor } = await asked();
  const before = editor.model();

  dialog()!.close();

  await expect.poll(dialog, SLOW).toBeNull();
  expect(editor.model()).toBe(before);
});

test('stays open for a click inside', async () => {
  await asked();

  document.querySelector<HTMLElement>('.dialog-body')!.click();

  expect(dialog()?.open).toBe(true);
});

test('leaves nothing behind in the page', async () => {
  await asked();
  const open = hosts();

  choose('blank');

  await expect.poll(hosts).toBe(open - 1);
});
