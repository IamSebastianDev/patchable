import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

test('draws a module without a finish as machined', () => {
  const { find } = mountRack();
  const panel = find('[data-module="vco"]');

  expect(panel.dataset['finish']).toBe('machined');
  expect(getComputedStyle(panel).backgroundImage).toContain('data:image/svg+xml');
});

test('leaves a panel plain without that finish', () => {
  const { find } = mountRack();
  const panel = find('[data-module="vco"]');

  panel.dataset['finish'] = '';

  expect(getComputedStyle(panel).backgroundImage).toBe('none');
});

test('draws a panel picked as porcelain in white, which undo takes back', async () => {
  const { editor, find } = mountWorkshop();
  await expect.poll(() => find('[data-finish-pick="porcelain"]')).toBeTruthy();
  const panel = () => getComputedStyle(find('section[data-module]')).backgroundColor;
  const before = panel();

  find('[data-finish-pick="porcelain"]').click();

  expect(editor.spec().finish).toBe('porcelain');
  await expect.poll(panel).toBe('rgb(238, 235, 228)');
  editor.undo();
  await expect.poll(panel).toBe(before);
});
