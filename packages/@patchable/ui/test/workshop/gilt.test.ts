import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

test.each(['gilt', 'porcelain'])(
  'offers no module colour in %s, and keeps the one picked',
  (finish) => {
    const { editor, find } = mountWorkshop();
    find('[data-colors="color"] [data-swatch="moss"]').click();

    find(`[data-finish-pick="${finish}"]`).click();

    expect(find('[data-colors="color"]').checkVisibility()).toBe(false);
    expect(editor.spec().color).toBe('moss');
    find('[data-finish-pick="machined"]').click();

    expect(find('[data-colors="color"]').checkVisibility()).toBe(true);
  },
);

test('glows amber in gilt', () => {
  const { find } = mountWorkshop();

  find('[data-finish-pick="gilt"]').click();

  const panel = find('section[data-finish="gilt"]');
  expect(getComputedStyle(panel).getPropertyValue('--color-glow').trim()).toBe('#ffb12b');
});
