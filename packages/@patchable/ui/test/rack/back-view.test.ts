import { expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { grab } from '../fixtures/drag.js';
import { mountRack } from '../fixtures/mount-rack.js';

/** The rack from behind, with the oscillator and the output in headers 0 and 1. */
const behind = async () => {
  // Wide enough that the second row, where the supply is, can be dropped on.
  await page.viewport(1280, 900);
  const rack = mountRack();
  rack.find('main').style.height = '880px';
  rack.find('[data-part="turn-over"]').click();
  // Nothing is where it will be until the case has finished turning.
  await expect.poll(() => rack.all('[data-board]').length).toBeGreaterThan(0);
  await Promise.all(document.getAnimations().map((animation) => animation.finished));

  const inlet = (module: string) => rack.find(`[data-power-module="${module}"]`);
  const header = (index: number) => rack.find(`[data-power-header="${index}"]`);

  return { ...rack, inlet, header };
};

test('shows boards and their power cables in place of panels', async () => {
  const { all, find } = await behind();

  expect(all('[data-board]')).toHaveLength(3);
  expect(all('[data-module]')).toEqual([]);
  expect(all('[data-power-header]')).toHaveLength(12);
  expect(all('[data-part="ribbon"][d]:not([d=""])')).toHaveLength(2);
  expect(find('[data-part="headers-used"]').textContent.trim()).toBe('2/12');
});

test('plugs a module into the header its cable is dropped on', async () => {
  const { inlet, header, rewired } = await behind();
  grab(inlet('vco')).dropOn(header(4));
  grab(header(7)).dropOn(inlet('out'));

  expect(rewired).toEqual([
    ['vco', 4],
    ['out', 7],
  ]);
});

test('pulls the cable that is dropped nowhere', async () => {
  const { header, find, rewired } = await behind();
  grab(header(0)).dropOn(find('[data-board="vco"] .board-name'));

  expect(rewired).toEqual([['vco']]);
});

test('says whether it wires itself, and switches that', () => {
  const { find, autowire } = mountRack();

  find('[data-part="autowire"]').click();

  expect(autowire()).toBe(false);
  expect(find('[data-part="autowire"]').textContent.trim()).toBe('Auto-wire: off');
});
