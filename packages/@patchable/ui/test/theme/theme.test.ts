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

test('takes lettering sizes and stroke ends from the theme', () => {
  const { find } = mountRack();
  const style = (selector: string) => getComputedStyle(find(selector));

  expect(style('[data-part="panel-title"]').fontSize).toBe('13px');
  expect(style('[data-part="knob-label"]').fontSize).toBe('9px');
  expect(style('[data-part="cable"]').strokeLinecap).toBe('round');
});

test('applies the component style sheets', () => {
  const { find } = mountRack();

  expect(getComputedStyle(find('.jack-socket')).width).toBe('24px');
});
