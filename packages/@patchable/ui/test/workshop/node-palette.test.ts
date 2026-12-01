import { manifests } from '@patchable/nodes';
import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const mounted = async () => {
  const workshop = mountWorkshop();
  workshop.find('[data-section="design"]').click();
  workshop.editor.flip();
  await expect.poll(() => workshop.part('node-search')).toBeTruthy();
  const search = (text: string) => {
    const field = workshop.part('node-search');
    if (!(field instanceof HTMLInputElement)) throw new Error('expected a field');
    field.value = text;
    field.dispatchEvent(new Event('input'));
  };
  const shown = () =>
    workshop
      .all('[data-part^="insert-"]')
      .filter((button) => !button.hidden)
      .map((button) => button.dataset['part']!.slice('insert-'.length));
  const groups = () =>
    workshop
      .all('[data-node-group]')
      .filter((group) => !group.hidden)
      .map((group) => group.dataset['nodeGroup']);

  return { ...workshop, search, shown, groups };
};

test('offers every node there is, once', async () => {
  const { shown } = await mounted();

  expect(shown().toSorted()).toEqual(Object.keys(manifests).toSorted());
});

test('narrows by name or by what a part does, and says when nothing matches', async () => {
  const { search, shown, groups, part } = await mounted();

  search('glide');
  await expect.poll(shown).toEqual(['slew']);
  expect(groups()).toEqual(['Modulation']);

  search('nothing at all');
  await expect.poll(shown).toEqual([]);
  expect(part('node-none').hidden).toBe(false);
});

test('tells about a node and its ports beside the list, and adds it on a click', async () => {
  const { part, find, node, search } = await mounted();
  // Give the palette room for a card outside either column of entries.
  part('palette').style.cssText = 'position: fixed; left: 500px; top: 80px; width: 200px';
  search('slew');
  const card = find('[data-card="slew"]');

  expect(card.textContent).toContain('Smooths sudden changes');
  expect([...card.querySelectorAll('li')].map((port) => port.textContent)).toEqual([
    'in',
    'rise',
    'fall',
    'out',
  ]);
  part('insert-slew').dispatchEvent(new PointerEvent('pointerenter'));
  await expect.poll(() => card.matches(':popover-open')).toBe(true);
  expect(card.getBoundingClientRect().right).toBeLessThan(
    part('palette').getBoundingClientRect().left,
  );

  part('insert-slew').click();
  expect(node('slew1')?.type).toBe('slew');
});
