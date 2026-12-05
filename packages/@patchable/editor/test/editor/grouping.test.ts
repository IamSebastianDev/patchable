import { manifests } from '@patchable/nodes';
import { createValidator } from '@patchable/spec';
import { oscillator } from '@repository/fixtures';
import { expect, test } from 'vitest';
import { createEditor, type Editor } from '../../src/editor/create-editor.js';
import { toSpec } from '../../src/model/to-spec.js';
import { everything } from '../fixtures/everything.js';

const validate = createValidator(manifests);

const ids = (items: readonly { id: () => string }[]) => items.map((item) => item.id());
const groups = (editor: Editor) =>
  editor
    .model()
    .controls()
    .map((control) => control.group()?.name());
const tick = () => Promise.resolve();
const placeOf = () => ({ x: 0, y: 0 });

/** An editor with the first and third control grouped. */
const grouped = async () => {
  const editor = createEditor(everything);
  const [first, , third] = editor.model().controls();
  await tick();
  editor.choose([first!, third!]);
  editor.group();
  await tick();

  return { editor, first: first!, third: third! };
};

test('stacks a new group together and chooses it as one', async () => {
  const { editor, first, third } = await grouped();

  expect(ids(editor.model().controls()).slice(0, 3)).toEqual(['level', 'tune', 'wave']);

  editor.select(undefined);
  editor.pick(first);
  expect(editor.chosen()).toEqual([first, third]);
  expect(editor.chosenGroup()).toBe(first.group());
});

test('keeps groups and their names in the module file', async () => {
  const { editor, first } = await grouped();
  editor.renameGroup(first.group()!, 'Voice');
  const written = toSpec(editor.model());

  expect(validate(written).ok).toBe(true);
  expect(editor.spec()).toEqual(written);

  editor.start(written);
  expect(groups(editor).filter(Boolean)).toEqual(['Voice', 'Voice']);
  const [, one, two] = editor.model().controls();
  expect(one!.group()).toBe(two!.group());
});

test('undoes a grouping in one step', async () => {
  const { editor } = await grouped();
  editor.undo();

  expect(toSpec(editor.model())).toEqual(everything);
});

test('copies a whole group into a group of its own, and part of one loose', async () => {
  const { editor, first, third } = await grouped();

  editor.pick(first);
  editor.duplicate(placeOf);
  expect(editor.chosenGroup()?.name()).toBe('Group 2');

  editor.select(third);
  editor.duplicate(placeOf);
  expect(editor.selection()?.group()).toBeUndefined();
});

test('moves parts in and out of a group by dragging layers', async () => {
  const { editor, first, third } = await grouped();
  const [level, , , push] = editor.model().controls();
  const group = first.group()!;

  editor.reorder(push!, group);
  expect(editor.membersOf(group)).toEqual([first, third, push]);

  editor.reorder(push!, level!);
  expect(editor.membersOf(group)).toEqual([first, third]);
});

test('moves and restacks a group without splitting it', async () => {
  const { editor, first } = await grouped();
  const last = editor.model().controls().at(-1)!;

  editor.reorder(first.group()!, last);
  expect(ids(editor.model().controls().slice(-2))).toEqual(['tune', 'wave']);

  editor.pick(first);
  editor.restack('back');
  expect(ids(editor.model().controls().slice(0, 2))).toEqual(['tune', 'wave']);
});

test('dissolves a group, and never gives two the same name', async () => {
  const { editor, first } = await grouped();
  const [, , , fourth, fifth] = editor.model().controls();
  editor.choose([fourth!, fifth!]);
  editor.group();
  editor.renameGroup(fourth!.group()!, 'Group 1');
  expect(fourth!.group()!.name()).not.toBe(first.group()!.name());

  editor.pick(first);
  editor.ungroup();
  expect(groups(editor).filter(Boolean)).toEqual(['Group 2', 'Group 2']);
});

test('groups nodes on the board, apart from the panel', () => {
  const editor = createEditor(oscillator);
  editor.flip();
  editor.insert(editor.model().nodes()[0]!.type);
  editor.selectAll();
  editor.group();

  expect(toSpec(editor.model()).nodes.every((node) => node.group === 'Group 1')).toBe(true);
});
