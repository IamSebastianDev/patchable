import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

const meter = (find: (selector: string) => HTMLElement) => ({
  reading: () => find('[data-part="load"]').textContent.trim(),
  state: () => find('[data-part="supply"]').dataset['state'],
});

test('shows what is drawn, and when that is too much', () => {
  const { find, load, tripped } = mountRack();
  const { reading, state } = meter(find);
  expect([reading(), state()]).toEqual(['60 / 200 mA', 'ok']);

  load.set(230);
  expect([reading(), state()]).toEqual(['230 / 200 mA', 'over']);
  tripped.set(true);
  expect(state()).toBe('tripped');
});

test('shows which modules have no power', () => {
  const { find, wired } = mountRack();
  const badge = () => getComputedStyle(find('[data-slot="vco"] .slot-unplugged')).display;
  expect(badge()).toBe('none');

  wired.set(['out']);

  expect(badge()).toBe('block');
});

test('is swapped for another size from the sidebar, or taken out', () => {
  const { find, all, supply } = mountRack();

  find('[data-supply="large"]').click();
  expect(find('[data-part="load"]').textContent).toContain('1200');

  find('[data-part="remove-supply"]').click();
  expect([supply(), all('[data-part="supply"]')]).toEqual([undefined, []]);
});
