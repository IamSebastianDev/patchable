import { oscillator } from '@repository/fixtures';
import { expect, test } from 'vitest';
import type { PlaceOf } from '../../src/clipboard/place.js';
import { createEditor } from '../../src/editor/create-editor.js';

const unplaced = new WeakMap<object, number>();
let places = 0;

/** Everything without a place of its own is given one that nothing else has. */
const placeOf: PlaceOf = (item) => {
  if (!unplaced.has(item)) unplaced.set(item, (places += 1) * 100);

  return { x: item.x() ?? unplaced.get(item)!, y: item.y() ?? 40 };
};

/** A history step closes at the end of a tick. */
const tick = () => Promise.resolve();

test('copies what is chosen beside itself, as one thing to undo', async () => {
  const editor = createEditor(oscillator);
  const count = () => editor.spec().controls.length;
  const before = count();
  const [first] = editor.model().controls();

  editor.select(first);
  editor.copy(placeOf);
  editor.paste(placeOf);
  editor.paste(placeOf);
  await tick();

  const [one, two] = editor.spec().controls.slice(before);
  expect(new Set([first!.id(), one!.id, two!.id]).size).toBe(3);
  expect([one!.x, two!.x]).toEqual([placeOf(first!).x + 10, placeOf(first!).x + 20]);
  expect(editor.chosen()).toEqual([editor.model().controls().at(-1)]);

  editor.undo();
  expect(count()).toBe(before);
});

test('puts what was cut back where it was, keeping its name', () => {
  const editor = createEditor(oscillator);
  const [first] = editor.model().controls();
  const id = first!.id();
  const { x, y } = placeOf(first!);

  editor.select(first);
  editor.cut(placeOf);
  expect(editor.spec().controls.map((control) => control.id)).not.toContain(id);

  editor.paste(placeOf);
  expect(editor.spec().controls.at(-1)).toMatchObject({ id, x, y });
});

test('pastes where asked, keeping how things lie to each other', () => {
  const editor = createEditor(oscillator);
  editor.selectAll();
  const [first, second] = editor.model().controls().map(placeOf);

  editor.copy(placeOf);
  const before = editor.spec().controls.length;
  editor.paste(placeOf, { x: 0, y: 0 });
  const [one, two] = editor.spec().controls.slice(before);

  expect(two!.x! - one!.x!).toBe(second!.x - first!.x);
  expect(
    Math.min(
      ...editor
        .spec()
        .controls.slice(before)
        .map((control) => control.x!),
    ),
  ).toBe(0);
});

test('carries the wires among copied nodes, and no others', () => {
  const editor = createEditor(oscillator);
  editor.flip();
  const { nodes, wires } = editor.spec();
  const among = wires.filter((ends) => ends.every((end) => end.includes('.'))).length;

  editor.selectAll();
  editor.duplicate(placeOf);

  expect(editor.spec().nodes).toHaveLength(nodes.length * 2);
  expect(editor.spec().wires).toHaveLength(wires.length + among);
  expect(editor.issues().filter(({ severity }) => severity === 'error')).toEqual([]);
});

test('pastes only on the side that what was copied belongs to', () => {
  const editor = createEditor(oscillator);
  editor.select(editor.model().controls()[0]);
  editor.copy(placeOf);
  editor.flip();
  const { nodes, controls } = editor.spec();

  editor.paste(placeOf);

  expect(editor.canPaste()).toBe(false);
  expect(editor.spec()).toMatchObject({ nodes, controls });
});
