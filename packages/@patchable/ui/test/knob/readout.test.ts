import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { parseValue } from '../../src/shared/parse-value.js';
import { hoverHints } from '../../src/shared/hover-hints.js';
import { mountRack } from '../fixtures/mount-rack.js';

const field = () => document.querySelector<HTMLInputElement>('[data-part="knob-value"]')!;
const shown = () => field().closest('[popover]')!.matches(':popover-open');

afterEach(() => hoverHints.tooltips.set(true));

test('leaves hover hints off while allowing a value to be edited with keyboard focus', async () => {
  hoverHints.tooltips.set(false);
  const { dial, tune } = mountRack();
  await userEvent.hover(dial());
  await new Promise((resolve) => setTimeout(resolve, 600));
  expect(shown()).toBe(false);

  dial().focus();
  await expect.poll(shown).toBe(true);
  await userEvent.fill(field(), '880');
  await userEvent.keyboard('{Enter}');
  expect(tune()).toBe(880);
});

test('floats the value by a knob only while it is pointed at or in use', async () => {
  const { dial } = mountRack();
  await userEvent.unhover(dial());
  await expect.poll(shown).toBe(false);

  await userEvent.hover(dial());
  await expect.poll(shown).toBe(true);

  await userEvent.unhover(dial());
  await expect.poll(shown).toBe(false);
  dial().focus();
  await expect.poll(shown).toBe(true);
});

test('does not open a readout when the pointer passes over a knob', async () => {
  const { dial } = mountRack();
  await userEvent.hover(dial());
  expect(shown()).toBe(false);
  await userEvent.unhover(dial());
  await new Promise((resolve) => setTimeout(resolve, 600));
  expect(shown()).toBe(false);
});

test('dismisses the readout after turning, while keeping the knob ready for keys', async () => {
  const { dial } = mountRack();
  await userEvent.hover(dial());
  dial().dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientY: 200 }));
  window.dispatchEvent(new PointerEvent('pointermove', { clientY: 150 }));
  window.dispatchEvent(new PointerEvent('pointerup', { clientY: 150 }));
  await userEvent.unhover(dial());
  await expect.poll(shown).toBe(false);
  expect(document.activeElement).toBe(dial());

  await userEvent.keyboard('{ArrowUp}');
  await expect.poll(shown).toBe(true);
});

test('sets the value to what is typed, kept within its range', async () => {
  const { dial, tune } = mountRack();
  await userEvent.hover(dial());

  await userEvent.fill(field(), '880');
  await userEvent.keyboard('{Enter}');
  expect(tune()).toBe(880);

  await userEvent.fill(field(), '99999');
  await userEvent.keyboard('{Enter}');
  expect(tune()).toBe(2000);

  await userEvent.fill(field(), 'nonsense');
  await userEvent.keyboard('{Enter}');
  expect([tune(), field().value]).toEqual([2000, '2000']);
});

test('anchors the readout to its knob through zoom and a transformed ancestor', async () => {
  const { dial } = mountRack();
  const host = document.body.querySelector<HTMLElement>(':scope > div')!;
  host.style.zoom = '0.8';
  host.style.transform = 'translate(40px, 30px) scale(0.9)';
  await userEvent.hover(dial());
  await expect.poll(shown).toBe(true);

  const anchor = field().closest('[popover]')!.parentElement!;
  const box = field().closest('[popover]')!;
  await expect
    .poll(() => {
      const control = anchor.getBoundingClientRect();
      const popover = box.getBoundingClientRect();
      return Math.abs(popover.x + popover.width / 2 - control.x - control.width / 2);
    })
    .toBeLessThan(1);
  expect(box.getBoundingClientRect().top).toBeGreaterThanOrEqual(
    anchor.getBoundingClientRect().bottom,
  );
});

test.each([
  [undefined, '0,5', 0, 0.5],
  ['note', 'c#2', 0, 13],
  ['note', '7', 0, 7],
  ['percent', '40 %', 0, 0.4],
  ['hz', '2 kHz', 0, 2000],
  ['hz', '440', 2000, 440],
  ['time', '30', 0.02, 0.03],
  ['time', '2 s', 0.02, 2],
  ['whole', '', 0, undefined],
] as const)('reads %s typed as %s', (format, text, current, value) => {
  expect(parseValue({ text, format, current })).toBe(value);
});
