import { afterEach, expect, test, vi } from 'vitest';
import { caseGeometry } from '../../src/rack/case-geometry.js';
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

test.each([
  [0, '3u'],
  [1, '1u'],
] as const)('filters for the height of row %s when adding there', async (row, height) => {
  const { find, size } = mountRack();
  size.set({ hp: 30, rows: 2, utility: [1] });
  const rail = find('[data-rail]');
  const { left, top, width, height: screenHeight } = rail.getBoundingClientRect();
  const geometry = caseGeometry(size());
  const scale = screenHeight / rail.offsetHeight;
  find('[data-part="stage"]').dispatchEvent(
    new MouseEvent('dblclick', {
      bubbles: true,
      clientX: left + width / 2,
      clientY: top + (rail.clientTop + geometry.top(row) + geometry.rowHeight(row) / 2) * scale,
    }),
  );

  await vi.waitUntil(() => dialog()?.open);
  const filter = dialog()!.querySelector<HTMLInputElement>(
    `[data-part="catalog-height"] input[value="${height}"]`,
  )!;
  expect(filter.checked).toBe(true);
  expect(Boolean(document.querySelector('[data-pick="Oscillator"]'))).toBe(height === '3u');
  filter.click();
  expect(filter.checked).toBe(false);
  await expect.poll(() => document.querySelector('[data-pick="Oscillator"]')).toBeTruthy();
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
