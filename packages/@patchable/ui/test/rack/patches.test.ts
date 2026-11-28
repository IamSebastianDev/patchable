import { afterEach, expect, test, vi } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

const dialog = () => document.querySelector('dialog');
const press = async (selector: string) => {
  await vi.waitUntil(() => document.querySelector(selector));
  document.querySelector<HTMLElement>(selector)!.click();
};

afterEach(async () => {
  dialog()?.close();
  await vi.waitUntil(() => !dialog());
});

test('asks for a name the first time, then saves over it', async () => {
  const { find, memory } = mountRack();

  find('[data-part="save-patch"]').click();
  await vi.waitUntil(() => document.querySelector('[data-part="patch-name"]'));
  document.querySelector<HTMLInputElement>('[data-part="patch-name"]')!.value = 'Drone';
  await press('[data-answer="save"]');
  await vi.waitUntil(() => !dialog());

  find('[data-part="save-patch"]').click();
  await Promise.resolve();

  expect(memory.patches().map(({ name }) => name)).toEqual(['Drone']);
  expect(find('[data-part="patch-title"]').textContent.trim()).toBe('Drone');
  expect(dialog()).toBeNull();
});

test('opens an empty rack at once when nothing would be lost', async () => {
  const { find, memory } = mountRack();

  find('[data-part="open-patch"]').click();
  await press('[data-open=""]');

  await expect.poll(() => memory.opened).toEqual([undefined]);
});

test.each([
  ['cancel', 0],
  ['leave', 1],
])('asks before replacing unsaved changes, and answers %s', async (choice, opened) => {
  const { find, memory } = mountRack();
  memory.unsaved.set(true);
  expect(find('[data-part="patch-title"]').textContent).toContain('•');

  find('[data-part="open-patch"]').click();
  await press('[data-open=""]');
  await press(`[data-answer="${choice}"]`);

  await vi.waitUntil(() => !dialog());
  expect(memory.opened).toHaveLength(opened);
});

test('starts a new empty patch from the rail', async () => {
  const { find, memory } = mountRack();

  find('[data-part="new-patch"]').click();

  await expect.poll(() => memory.opened).toEqual([undefined]);
});
