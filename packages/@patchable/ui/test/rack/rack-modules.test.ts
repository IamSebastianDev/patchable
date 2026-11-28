import { afterEach, expect, test, vi } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

const dialog = () => document.querySelector('dialog');
const cableCount = (found: Element[]) => found.filter((path) => path.getAttribute('d')).length;

afterEach(async () => {
  dialog()?.close();
  await vi.waitUntil(() => !dialog());
});

test('adds a module picked from the dialog', async () => {
  const { find, all } = mountRack();

  find('[data-part="stage"]').dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
  await vi.waitUntil(() => dialog()?.open);
  document.querySelector<HTMLElement>('[data-pick="Oscillator"]')!.click();

  await expect.poll(() => all('section[data-module]')).toHaveLength(4);
});

test('takes a module out, along with what was drawn to it', () => {
  const { find, all } = mountRack();
  expect(cableCount(all('[data-part="cable"]'))).toBe(1);

  find('[data-remove="vco"]').click();

  expect(all('section[data-module]')).toHaveLength(2);
  expect(cableCount(all('[data-part="cable"]'))).toBe(0);
});

test('keeps the panels that stay as they were', () => {
  const { find } = mountRack();
  const out = find('section[data-module="out"]');

  find('[data-remove="vco"]').click();

  expect(find('section[data-module="out"]')).toBe(out);
});
