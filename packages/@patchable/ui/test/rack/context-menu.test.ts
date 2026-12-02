import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

/** A right click, or two clicks, in the middle of an element. */
const at = (element: Element, type: 'contextmenu' | 'dblclick') => {
  const { left, top, width, height } = element.getBoundingClientRect();
  element.dispatchEvent(
    new MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: left + width / 2,
      clientY: top + height / 2,
    }),
  );
};

const menu = () => document.querySelector<HTMLElement>('[data-part="context-menu"]');
const dialog = () => document.querySelector('dialog[open]');

const items = () =>
  [...(menu()?.querySelectorAll<HTMLElement>('[data-menu-item]') ?? [])].map(
    (item) => item.dataset['menuItem'],
  );
const choose = (label: string) =>
  menu()!.querySelector<HTMLElement>(`[data-menu-item="${label}"]`)!.click();

const rack = async () => {
  const mounted = mountRack();
  await expect.poll(() => mounted.find('[data-module="vco"]')).toBeTruthy();
  return mounted;
};

test('offers what can be done with a module, and does what is chosen', async () => {
  const { find, asked } = await rack();

  at(find('[data-module="vco"] [data-part="panel-title"]'), 'contextmenu');
  await expect.poll(items).toContain('Duplicate');
  expect(items()).toEqual([
    'Duplicate',
    'Reset knobs',
    'Quick Reference',
    'Show in list',
    'Open in workshop',
    'Unplug power',
    'Pull its cables',
    'Remove',
  ]);
  choose('Duplicate');

  expect(asked).toEqual(['duplicate vco']);
  await expect.poll(menu).toBeNull();
});

test('offers the cable of a jack, to pull', async () => {
  const { jack, cables } = await rack();

  at(jack('out', 'l'), 'contextmenu');
  await expect.poll(items).toEqual(['Remove cable']);
  choose('Remove cable');

  expect(cables()).toEqual([]);
});

test('offers what can be done with the rack beside the modules, and goes once its popover closes', async () => {
  const { find } = await rack();

  at(find('[data-part="stage"]'), 'contextmenu');
  await expect.poll(items).toContain('Pull all cables');
  // What a press elsewhere or Escape does, which no made-up event can stand in for.
  menu()!.hidePopover();

  await expect.poll(menu).toBeNull();
});

test('opens the modules on two clicks beside them, and not on one', async () => {
  const { find } = await rack();
  at(find('[data-module="vco"] [data-part="panel-title"]'), 'dblclick');
  expect(dialog()).toBeNull();
  at(find('[data-part="stage"]'), 'dblclick');

  await expect.poll(dialog).toBeTruthy();
  document.querySelector<HTMLElement>('[data-part="dialog-close"]')!.click();
});

const disabled = (label: string) =>
  menu()!.querySelector(`[data-menu-item="${label}"]`)!.hasAttribute('disabled');

test('greys out what cannot be done now', async () => {
  const { find } = await rack();
  at(find('[data-part="stage"]'), 'contextmenu');
  await expect.poll(items).toContain('Redo');

  expect([disabled('Undo'), disabled('Redo')]).toEqual([false, true]);
});

test('opens and closes a quick reference without blocking the rack', async () => {
  const { find } = await rack();
  at(find('[data-module="vco"] [data-part="panel-title"]'), 'contextmenu');
  await expect.poll(items).toContain('Quick Reference');
  choose('Quick Reference');

  await expect.poll(() => find('[data-part="quick-reference"]')).toBeTruthy();
  expect(find('[data-part="quick-reference"]').textContent).toContain('Inputs');
  expect(dialog()).toBeNull();
  find('[data-part="close-reference"]').click();
  await expect.poll(() => document.querySelector('[data-part="quick-reference"]')).toBeNull();
});
