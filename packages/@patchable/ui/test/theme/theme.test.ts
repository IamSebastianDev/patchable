import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

const background = (element: Element) => getComputedStyle(element).backgroundColor;

test('styles the panels from the theme tokens', () => {
  const { find } = mountRack();

  expect(background(find('[data-module="vco"]'))).toBe('rgb(31, 33, 36)');
});

test('re-themes one panel by setting a token on it', () => {
  const { find } = mountRack();
  find('[data-module="vco"]').style.setProperty('--color-panel', 'rgb(216, 210, 195)');

  expect(background(find('[data-module="vco"]'))).toBe('rgb(216, 210, 195)');
  expect(background(find('[data-module="out"]'))).toBe('rgb(31, 33, 36)');
});

test('applies the component style sheets', () => {
  const { find } = mountRack();

  expect(getComputedStyle(find('.jack-socket')).width).toBe('24px');
});
