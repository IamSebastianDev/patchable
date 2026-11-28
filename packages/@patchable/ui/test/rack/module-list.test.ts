import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

test('lists the modules in the order they sit, and says which have no power', async () => {
  const { all, wired } = mountRack();
  const rows = () =>
    all('[data-module-row]').map((row) => row.textContent?.replaceAll(/\s+/g, ' ').trim());
  expect(rows()).toEqual(['Oscillator', 'Output', 'Supply S']);

  wired.set(['out']);

  expect(rows()[0]).toBe('Oscillator no power');
});

test('picks a module out and takes one out', async () => {
  const { find, modules } = mountRack();

  find('[data-module-row="out"]').click();
  expect(find('[data-slot="out"]').dataset['focused']).toBe('true');

  find('[data-remove="out"]').click();
  expect(modules().map(({ id }) => id)).toEqual(['vco', 'psu']);
});
