import { expect, test, vi } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const rightClick = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  const at = { clientX: left + width / 2, clientY: top + height / 2 };
  element.dispatchEvent(new MouseEvent('contextmenu', { ...at, bubbles: true, cancelable: true }));
};

const key = (letter: string) => {
  const event = new KeyboardEvent('keydown', {
    key: letter,
    metaKey: true,
    bubbles: true,
    cancelable: true,
  });
  document.body.dispatchEvent(event);

  return event.defaultPrevented;
};

const item = (label: string) =>
  document.querySelector<HTMLButtonElement>(`[data-menu-item="${label}"]`)!;

const mounted = () => {
  const workshop = mountWorkshop();
  const { editor } = workshop;
  const count = () => editor.spec().controls.length;
  const [first] = editor.model().controls();

  return { ...workshop, count, first: first!.id() };
};

test('copies and pastes with the keyboard, beside what was copied', async () => {
  const { editor, handle, press, count, first } = mounted();
  const before = count();
  press(handle(first));

  // With nothing copied, pasting is left to the browser.
  expect(key('v')).toBe(false);
  expect([key('c'), key('v')]).toEqual([true, true]);
  expect(count()).toBe(before + 1);

  const [copy] = editor.spec().controls.slice(-1);
  const { x, y } = editor.spec().controls.at(-1)!;
  expect(copy!.id).not.toBe(first);
  expect([x, y]).not.toEqual([undefined, undefined]);

  key('x');
  expect(count()).toBe(before);
  key('a');
  expect(editor.chosen()).toHaveLength(before);
});

test('chooses what is right clicked, and offers what can be done with it', async () => {
  const { editor, handle, count, first } = mounted();
  const before = count();

  rightClick(handle(first));
  await vi.waitFor(() => expect(item('Duplicate')).toBeTruthy());
  expect(editor.selection()).toBe(editor.model().controls()[0]);
  expect(item('Paste').disabled).toBe(true);

  item('Duplicate').click();
  expect(count()).toBe(before + 1);
  await vi.waitFor(() => expect(item('Duplicate')).toBeNull());
});

test('keeps a choice of several that one of them is right clicked in', async () => {
  const { editor, handle, press } = mounted();
  const [one, two] = editor.model().controls();
  press(handle(one!.id()));
  editor.toggle(two!);

  rightClick(handle(two!.id()));
  await vi.waitFor(() => expect(item('Delete')).toBeTruthy());

  expect(editor.chosen()).toEqual([one, two]);
});

test('pastes where the canvas was right clicked', async () => {
  const { editor, handle, press, find, count, first } = mounted();
  press(handle(first));
  key('c');
  const before = count();

  rightClick(find('[data-module="draft"]'));
  await vi.waitFor(() => expect(item('Paste here')).toBeTruthy());
  item('Paste here').click();

  const panel = find('[data-module="draft"]');
  const pasted = editor.spec().controls.at(-1)!;
  expect(count()).toBe(before + 1);
  expect(Math.abs(pasted.x! - panel.offsetWidth / 2)).toBeLessThanOrEqual(1);
  expect(Math.abs(pasted.y! - panel.offsetHeight / 2)).toBeLessThanOrEqual(1);
});
