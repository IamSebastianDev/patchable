import { iterRetis } from '@patchable/modules';
import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

test('keeps the module editable and exports all four lamps of a pad', async () => {
  const { editor, input, change, all } = mountWorkshop();
  editor.start(iterRetis);
  const pad = editor
    .model()
    .controls()
    .find(({ id }) => id() === 'pad1')!;
  editor.select(pad);
  await expect
    .poll(() => input('lamp')?.value)
    .toBe('pad1_light1, pad1_light2, pad1_light3, pad1_light4');
  expect(editor.issues()).toEqual([]);
  const title = all('.label').find((label) => label.textContent.trim() === 'Iter Retis')!;
  expect(getComputedStyle(title).fontFamily).toContain('IBM Plex Mono');
  expect(editor.spec().hp).toBe(10);
  expect(editor.spec().controls.some(({ kind }) => kind === 'display')).toBe(false);
  expect(editor.spec().controls.find(({ id }) => id === 'tune')).toMatchObject({
    format: 'note',
    size: 18,
  });
  const pads = editor.spec().controls.filter(({ id }) => /^pad\d+$/.test(id));
  expect(pads).toHaveLength(16);
  expect(pads.every((control) => control.kind === 'button' && control.shape === 'square')).toBe(
    true,
  );
  change(input('lamp'), 'pad1_light4, pad1_light2');
  expect(editor.spec().controls.find(({ id }) => id === 'pad1')).toMatchObject({
    lamp: ['pad1_light4', 'pad1_light2'],
  });
  editor.undo();
  expect(editor.spec()).toEqual(iterRetis);
  expect(editor.importModule(editor.exportModule()!.text)).toEqual([]);
  expect(editor.spec()).toEqual(iterRetis);
});
