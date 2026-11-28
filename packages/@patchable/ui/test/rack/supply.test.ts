import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

test('is a module like any other, with a meter and the switch on its panel', () => {
  const { find, presses } = mountRack();
  const slot = find('[data-slot="psu"]');
  expect(slot.querySelector('section[data-module="psu"]')).not.toBeNull();

  slot.querySelector<HTMLElement>('[data-part="switch"]')!.click();

  expect(presses).toHaveLength(1);
});

test('shows what is drawn, and when that is too much', () => {
  const { find, load, tripped } = mountRack();
  const reading = () => find('[data-part="meter-text"]').textContent.trim();
  const state = () => find('[data-part="meter"]').dataset['state'];
  expect([reading(), state()]).toEqual(['60/200', 'ok']);

  load.set(230);
  expect([reading(), state()]).toEqual(['230/200', 'over']);
  tripped.set(true);
  expect([reading(), state()]).toEqual(['tripped', 'tripped']);
});

test('shows which modules have no power, which a supply never is', () => {
  const { find, wired } = mountRack();
  const badge = (id: string) =>
    getComputedStyle(find(`[data-slot="${id}"] .slot-unplugged`)).display;
  expect(badge('vco')).toBe('none');

  wired.set(['out']);

  expect([badge('vco'), badge('psu')]).toEqual(['block', 'none']);
});

test('is taken out like any module', () => {
  const { find, all } = mountRack();

  find('[data-slot="psu"] [data-part="take-out"]').click();

  expect(all('[data-part="switch"]')).toEqual([]);
});

test('lets every LED know when the supply browns out', () => {
  const { find, brownout } = mountRack();
  const frame = find('[data-slot="vco"]');
  expect(frame.dataset['brownout']).toBe('false');

  brownout.set(0.5);

  expect([frame.dataset['brownout'], frame.style.getPropertyValue('--strain')]).toEqual([
    'true',
    '0.5',
  ]);
});
