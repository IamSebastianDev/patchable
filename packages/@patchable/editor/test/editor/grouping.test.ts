import { manifests } from '@patchable/nodes';
import { createValidator } from '@patchable/spec';
import { oscillator } from '@repository/fixtures';
import { expect, test } from 'vitest';
import { createEditor, type Editor } from '../../src/editor/create-editor.js';
import type { Selection } from '../../src/editor/selection.js';
import { toSpec } from '../../src/model/to-spec.js';
import { everything } from '../fixtures/everything.js';

const validate = createValidator(manifests);

/** Whether these lie next to each other in the stack, with nothing between. */
const together = (editor: Editor, items: readonly Selection[]) => {
  const all: readonly Selection[] = editor.model().controls();
  const places = items.map((item) => all.indexOf(item));

  return Math.max(...places) - Math.min(...places) === items.length - 1;
};
const groups = (editor: Editor) =>
  editor
    .model()
    .controls()
    .map((control) => control.group()?.name());
/** Lets the open step close, as it does between two events in a page. */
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

  expect(together(editor, [first, third])).toBe(true);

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
  const copy = editor.chosenGroup()!;
  expect(editor.membersOf(copy)).toHaveLength(2);
  expect(copy.name()).not.toBe(first.group()!.name());

  editor.select(third);
  editor.duplicate(placeOf);
  expect(editor.selection()?.group()).toBeUndefined();
});

test('moves parts in and out of a group by dragging layers', async () => {
  const { editor, first, third } = await grouped();
  const [loose, , , other] = editor.model().controls();
  const group = first.group()!;

  editor.reorder(other!, group);
  expect(other!.group()).toBe(group);
  expect(together(editor, [first, third, other!])).toBe(true);

  editor.reorder(other!, loose!);
  expect(other!.group()).toBeUndefined();
});

test('moves and restacks a group without splitting it', async () => {
  const { editor, first, third } = await grouped();
  const top = editor.model().controls().at(-1)!;

  editor.reorder(first.group()!, top);
  expect(editor.model().controls().slice(-2)).toEqual([first, third]);

  editor.pick(first);
  editor.restack('back');
  expect(editor.model().controls().slice(0, 2)).toEqual([first, third]);
});

test('keeps groups apart when one is given the name of another', async () => {
  const { editor, first } = await grouped();
  const [, , , fourth, fifth] = editor.model().controls();
  editor.choose([fourth!, fifth!]);
  editor.group();

  editor.renameGroup(fourth!.group()!, first.group()!.name());
  editor.start(editor.spec());

  const names = groups(editor).filter(Boolean);
  expect([names.length, new Set(names).size]).toEqual([4, 2]);
});

test('dissolves a group, leaving its parts in the module', async () => {
  const { editor, first, third } = await grouped();
  const count = editor.model().controls().length;

  editor.pick(first);
  editor.ungroup();

  expect([first.group(), third.group()]).toEqual([undefined, undefined]);
  expect(editor.model().controls()).toHaveLength(count);
});

test('groups nodes on the board', () => {
  const editor = createEditor(oscillator);
  editor.flip();
  editor.insert(editor.model().nodes()[0]!.type);
  editor.selectAll();
  editor.group();

  const names = toSpec(editor.model()).nodes.map((node) => node.group);
  expect(names).toHaveLength(2);
  expect(names[0]).toBeDefined();
  expect(new Set(names).size).toBe(1);
});
