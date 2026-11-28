import { colors } from '@patchable/spec';
import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

test('gives each of the sixteen colours a panel of its own', async () => {
  const { all } = mountWorkshop();
  await expect.poll(() => all('[data-colors="color"] [data-swatch]')).toHaveLength(colors.length);

  const panels = all('[data-colors="color"] [data-swatch]').map(
    (swatch) => getComputedStyle(swatch).backgroundColor,
  );

  expect(new Set(panels).size).toBe(colors.length);
});

test('colours the panel from a swatch, which undo takes back', async () => {
  const { editor, find } = mountWorkshop();
  await expect.poll(() => find('[data-swatch="signal"]')).toBeTruthy();
  const panel = () => getComputedStyle(find('[data-module="draft"]')).backgroundColor;
  const selected = () =>
    find('[data-colors="color"] [data-swatch][data-selected="true"]').dataset['swatch'];
  expect([panel(), selected()]).toEqual(['rgb(31, 33, 36)', 'graphite']);

  find('[data-swatch="signal"]').click();

  expect([panel(), selected()]).toEqual(['rgb(185, 58, 47)', 'signal']);
  expect(editor.spec().color).toBe('signal');
  editor.undo();
  expect([panel(), selected()]).toEqual(['rgb(31, 33, 36)', 'graphite']);
});
