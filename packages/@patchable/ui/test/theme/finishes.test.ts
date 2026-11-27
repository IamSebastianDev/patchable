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

  panel.dataset['finish'] = 'lit';

  expect(getComputedStyle(panel).backgroundImage).toBe('none');
});

test('prints a panel picked as print, which undo takes back', async () => {
  const { editor, find } = mountWorkshop();
  await expect.poll(() => find('[data-finish-pick="print"]')).toBeTruthy();
  const title = () => getComputedStyle(find('[data-part="panel-title"]'));

  find('[data-finish-pick="print"]').click();

  expect(editor.spec().finish).toBe('print');
  expect([title().textAlign, title().fontSize]).toEqual(['left', '18px']);
  editor.undo();
  expect(title().textAlign).toBe('center');
});
