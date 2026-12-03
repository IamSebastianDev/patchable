import { beforeEach, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { sidebarFolded } from '../../src/sidebar/sidebar-folded.js';
import { mountRack } from '../fixtures/mount-rack.js';

beforeEach(() => sidebarFolded.set(false));

test('shows one section of the sidebar at a time, as the rail says', () => {
  const { find } = mountRack();
  const hidden = () =>
    ['setup', 'modules', 'patch'].map((name) => find(`[data-panel="${name}"]`).hidden);
  expect(hidden()).toEqual([false, true, true]);

  find('[data-section="patch"]').click();

  expect(hidden()).toEqual([true, true, false]);
});

test('folds the sidebar into the rail on the section in sight', () => {
  const { find } = mountRack();

  find('[data-section="setup"]').click();
  expect(find('[data-panel="setup"]').checkVisibility()).toBe(false);

  find('[data-section="setup"]').click();
  expect(find('[data-panel="setup"]').checkVisibility()).toBe(true);
});

test('gives the canvas its height back when all visible groups are closed on a small screen', async () => {
  await page.viewport(431, 804);
  const { find } = mountRack();
  const aside = find('[data-part="aside"]');
  const stage = find('[data-part="stage"]');
  const openHeight = aside.offsetHeight;
  const canvasHeight = stage.offsetHeight;
  const groups = [...find('[data-panel="setup"]').querySelectorAll('details')];

  groups.forEach((group) => {
    group.open = false;
  });

  expect(aside.offsetHeight).toBeLessThan(openHeight);
  expect(stage.offsetHeight).toBeGreaterThan(canvasHeight);
  expect(find('[data-group="Case"] summary').checkVisibility()).toBe(true);
  expect(find('[data-section="setup"]').checkVisibility()).toBe(true);

  // Open groups in hidden sections do not keep Setup tall, but showing one does.
  find('[data-section="modules"]').click();
  expect(aside.offsetHeight).toBe(openHeight);
  find('[data-section="setup"]').click();
  expect(aside.offsetHeight).toBeLessThan(openHeight);

  groups[0]!.open = true;
  expect(aside.offsetHeight).toBe(openHeight);
});

test('keeps the sidebar beside the canvas when its groups close on a wide screen', async () => {
  await page.viewport(1280, 800);
  const { find } = mountRack();
  const aside = find('[data-part="aside"]');
  const height = aside.offsetHeight;

  find('[data-panel="setup"]')
    .querySelectorAll('details')
    .forEach((group) => {
      group.open = false;
    });

  expect(aside.offsetHeight).toBe(height);
});
