import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

test('has one hole above and one below when narrow, and prints no label it lacks', async () => {
  const { editor, find, all } = mountWorkshop();
  expect(all('[data-part="hole"]')).toHaveLength(4);

  editor.model().hp.set(4);
  editor.model().label.set(undefined);

  await expect.poll(() => all('[data-part="hole"]')).toHaveLength(2);
  expect(find('[data-part="panel-title"]').textContent.trim()).toBe('');
});

test('draws its edge over what is printed, and under the hardware', () => {
  const { find } = mountWorkshop();
  const edge = getComputedStyle(find('[data-module="draft"]'), '::after');

  // Printing lies at -10, and the hardware in the flow.
  expect(edge.zIndex).toBe('-1');
  expect(edge.boxShadow).toContain('inset');
});
