import { expect, test, vi } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const rightClick = (element: Element) =>
  element.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));

const item = (label: string) =>
  document.querySelector<HTMLButtonElement>(`[data-menu-item="${label}"]`)!;

const key = (name: string, target: Element) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));

const at = (x: number) => ({ clientX: x, clientY: x, bubbles: true });

const origin = () => ({ x: 0, y: 0 });

/** Drags an element by a good way. */
const drag = (element: Element) => {
  element.dispatchEvent(new PointerEvent('pointerdown', at(100)));
  window.dispatchEvent(new PointerEvent('pointermove', at(140)));
  window.dispatchEvent(new PointerEvent('pointerup', at(140)));
};

/** A workshop with its first control locked from the menu. */
const locked = async () => {
  const workshop = mountWorkshop();
  const [first] = workshop.editor.model().controls();
  const id = first!.id();
  rightClick(workshop.handle(id));
  await vi.waitFor(() => expect(item('Lock')).toBeTruthy());
  item('Lock').click();
  const place = () => {
    const { x, y } = workshop.control(id)!;
    return [x, y];
  };

  return { ...workshop, id, place };
};

test('holds a locked part against dragging, nudging and deleting', async () => {
  const { editor, handle, find, control, id, place } = await locked();
  const before = place();
  expect(control(id)).toMatchObject({ locked: true });
  expect(editor.issues()).toEqual([]);

  drag(handle(id));
  key('ArrowRight', find('[data-part="stage"]'));
  key('Delete', find('[data-part="stage"]'));

  expect(place()).toEqual(before);
  expect(editor.selection()?.id()).toBe(id);
});

test('carries the rest of a choice, leaving what is locked', async () => {
  const { editor, handle, control, place } = await locked();
  const [, other] = editor.model().controls();
  const before = [place(), control(other!.id())];
  editor.toggle(other!);

  drag(handle(other!.id()));

  expect(place()).toEqual(before[0]);
  expect(control(other!.id())).not.toEqual(before[1]);
});

test('is unlocked from the layer list, and its copies start loose', async () => {
  const { editor, find, control, id } = await locked();

  editor.duplicate(origin);
  expect(editor.spec().controls.at(-1)).not.toHaveProperty('locked');
  await expect.poll(() => find(`[data-unlock="${id}"]`).hidden).toBe(false);
  find(`[data-unlock="${id}"]`).click();

  expect(control(id)).not.toHaveProperty('locked');
});
