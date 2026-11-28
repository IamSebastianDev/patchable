import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

test('offers no module colour in gilt, and keeps the one picked', () => {
  const { editor, find } = mountWorkshop();
  find('[data-section="properties"]').click();
  find('[data-colors="color"] [data-swatch="moss"]').click();

  find('[data-finish-pick="gilt"]').click();

  expect(find('[data-colors="color"]').checkVisibility()).toBe(false);
  expect(editor.spec().color).toBe('moss');
  const panel = find('section[data-finish="gilt"]');
  expect(getComputedStyle(panel).getPropertyValue('--color-glow').trim()).toBe('#ffb12b');

  find('[data-finish-pick="machined"]').click();

  expect(find('[data-colors="color"]').checkVisibility()).toBe(true);
});
