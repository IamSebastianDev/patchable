import type { WritableGrain } from '@grainular/grains';
import { oscillator, output } from '@repository/fixtures';
import { expect, test } from 'vitest';
import { createEditor, type Editor } from '../../src/editor/create-editor.js';
import { createHistory } from '../../src/history/create-history.js';
import { everything } from '../fixtures/everything.js';

/** Lets the open step close, as it does between two events in a page. */
const tick = () => Promise.resolve();

const tune = (editor: Editor) => {
  const knob = editor.model().controls()[0]!;
  if (knob.kind !== 'knob') throw new Error('expected a knob');

  return knob;
};

test('puts back the value a change replaced, and redoes it', async () => {
  const editor = createEditor(oscillator);
  tune(editor).default.set(10);
  await tick();
  tune(editor).default.set(12);

  editor.undo();
  expect(tune(editor).default()).toBe(10);
  editor.redo();
  expect(tune(editor).default()).toBe(12);
});

test('starts with nothing to undo or redo', () => {
  const { canUndo, canRedo } = createEditor(oscillator);

  expect([canUndo(), canRedo()]).toEqual([false, false]);
});

test('takes what happens in one tick as one step', () => {
  const editor = createEditor(oscillator);
  const before = editor.spec();

  editor.removeSelected();
  editor.select(editor.model().nodes()[0]);
  editor.removeSelected();
  editor.undo();

  expect(editor.spec()).toEqual(before);
  expect(editor.canUndo()).toBe(false);
});

test('records nothing of work done quietly', async () => {
  const editor = createEditor(oscillator);

  editor.quietly(() => tune(editor).x.set(5));
  await tick();

  expect([tune(editor).x(), editor.canUndo()]).toEqual([5, false]);
});

test('forgets what could be redone once something new is changed', async () => {
  const editor = createEditor(oscillator);
  editor.add('knob');
  await tick();
  editor.undo();

  editor.add('input');
  await tick();

  expect(editor.canRedo()).toBe(false);
});

test('brings back the very same node, with its wires', async () => {
  const editor = createEditor(oscillator);
  const [node] = editor.model().nodes();
  const before = editor.spec();

  editor.select(node);
  editor.removeSelected();
  await tick();
  editor.undo();

  expect(editor.model().nodes()[0]).toBe(node);
  expect(editor.spec()).toEqual(before);
});

test('drops a selection that undo takes away, and keeps one it does not', async () => {
  const editor = createEditor(oscillator);
  const [node] = editor.model().nodes();
  node!.x.set(40);
  await tick();
  editor.select(node);

  editor.undo();
  expect(editor.selection()).toBe(node);

  editor.add('knob');
  await tick();
  editor.undo();
  expect(editor.selection()).toBeUndefined();
});

test('undoes starting another module, back to the one that was open', async () => {
  const editor = createEditor(oscillator);
  const open = editor.model();

  editor.start(output);
  await tick();

  editor.undo();
  expect(editor.model()).toBe(open);
  expect(editor.spec()).toEqual(oscillator);
  editor.redo();
  expect(editor.spec()).toEqual(output);
});

/** Another value of the same sort, whatever a grain holds. */
const changed = (value: unknown) => {
  if (Array.isArray(value)) return [...value, 'extra'];
  return typeof value === 'number' ? value + 1 : `${String(value)}x`;
};

const isGrain = (value: unknown): value is WritableGrain<unknown> =>
  typeof value === 'function' && 'set' in value;

/** Everything a part holds that can be written, its params included. */
const writable = (item: object): WritableGrain<unknown>[] =>
  Object.entries(item).flatMap(([name, value]: [string, unknown]) => {
    if (name === 'params' && typeof value === 'object' && value) return writable(value);
    return isGrain(value) ? [value] : [];
  });

// Guards against a field made with a plain `grain`, which would not undo.
test('records every field of a module and its parts', async () => {
  const editor = createEditor(oscillator);
  expect(editor.importModule(JSON.stringify(everything))).toEqual([]);
  editor.add('knob');
  editor.insert('gain');
  editor.add('led');
  editor.decorate('star');
  editor.illustrate('data:image/png;base64,iVBORw0KGgo=');
  await tick();

  const model = editor.model();
  const parts = [model, ...model.controls(), ...model.nodes()];
  const grains = parts.flatMap(writable);

  for (const field of grains) {
    const before = field();
    const next = changed(before);
    field.set(next);
    editor.undo();
    expect(field()).toBe(before);
    editor.redo();
    expect(field()).toBe(next);
    editor.undo();
  }
});

test('remembers only so many steps', async () => {
  const history = createHistory();
  const value = history.grain(0);

  /** One step per number, each in a tick of its own. */
  const count = async (next: number): Promise<void> => {
    if (next > 150) return;
    value.set(next);
    await tick();
    await count(next + 1);
  };
  await count(1);
  while (history.canUndo()) history.undo();

  expect(value()).toBe(50);
});
