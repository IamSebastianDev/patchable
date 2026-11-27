import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

/** A real picture file, wider than a module will carry. */
const photo = async () => {
  const canvas = Object.assign(document.createElement('canvas'), { width: 2000, height: 1000 });
  canvas.getContext('2d')!.fillRect(0, 0, 500, 500);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve));

  return new File([blob!], 'photo.png', { type: 'image/png' });
};

const holding = (file: File) => {
  const data = new DataTransfer();
  data.items.add(file);

  return data;
};

const picture = () => document.querySelector<HTMLImageElement>('[data-part="picture"]');

test('prints a picked picture, redrawn small enough to carry', async () => {
  const { editor, part } = mountWorkshop();
  await expect.poll(() => part('add-image')).toBeTruthy();
  const input = part('add-image');
  if (!(input instanceof HTMLInputElement)) throw new Error('expected a file input');

  input.files = holding(await photo()).files;
  input.dispatchEvent(new Event('change', { bubbles: true }));

  await expect.poll(picture).not.toBeNull();
  await picture()!.decode();
  expect([picture()!.naturalWidth, picture()!.naturalHeight]).toEqual([768, 384]);
  expect(editor.issues()).toEqual([]);
  editor.undo();
  expect(picture()).toBeNull();
});

test('prints a dropped picture where it was let go', async () => {
  const { editor, find, part } = mountWorkshop();
  await expect.poll(() => find('[data-module="draft"]')).toBeTruthy();
  const { left, top } = find('[data-module="draft"]').getBoundingClientRect();
  const dataTransfer = holding(await photo());
  const init = { dataTransfer, bubbles: true, cancelable: true };
  part('stage').dispatchEvent(
    new DragEvent('drop', { ...init, clientX: left + 20, clientY: top + 100 }),
  );

  await expect.poll(picture).not.toBeNull();
  const dropped = editor.spec().controls.at(-1);
  expect(dropped?.kind).toBe('image');
  // A synthetic event rounds its coordinates, so a pixel either way is exact.
  expect(Math.abs(dropped!.x! - 20)).toBeLessThanOrEqual(1);
  expect(Math.abs(dropped!.y! - 100)).toBeLessThanOrEqual(1);
});

test('ignores a file that is no picture', async () => {
  const { editor, part } = mountWorkshop();
  await expect.poll(() => part('stage')).toBeTruthy();
  const before = editor.spec().controls.length;
  const text = new File(['hello'], 'notes.txt', { type: 'text/plain' });
  const init = { dataTransfer: holding(text), bubbles: true, cancelable: true };

  const drop = new DragEvent('drop', init);
  part('stage').dispatchEvent(drop);
  await new Promise((resolve) => setTimeout(resolve, 100));

  expect(drop.defaultPrevented).toBe(true);
  expect(editor.spec().controls).toHaveLength(before);
});

test('does not let a file dropped beside the canvas open in place of the page', async () => {
  const { part } = mountWorkshop();
  await expect.poll(() => part('aside')).toBeTruthy();
  const init = { dataTransfer: holding(await photo()), bubbles: true, cancelable: true };
  const drop = new DragEvent('drop', init);

  part('aside').dispatchEvent(drop);

  expect(drop.defaultPrevented).toBe(true);
});
