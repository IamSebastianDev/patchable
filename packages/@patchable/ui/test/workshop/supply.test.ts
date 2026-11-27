import { supplyIn } from '@patchable/spec';
import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

test('turns a module into a supply with nothing but parts and wires', async () => {
  const { editor, part } = mountWorkshop();
  part('add-switch').click();
  part('add-meter').click();
  editor.flip();
  await Promise.resolve();

  part('insert-supply').click();

  const { controls, nodes } = editor.spec();
  expect(controls.slice(-2).map(({ kind }) => kind)).toEqual(['switch', 'meter']);
  expect(nodes.at(-1)).toMatchObject({ type: 'supply' });
  expect(supplyIn(editor.spec())).toMatchObject({ capacity: 200, headers: 12 });
  expect(editor.issues()).toEqual([]);
});
