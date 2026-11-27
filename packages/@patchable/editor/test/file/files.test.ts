import { expect, test } from 'vitest';
import { createEditor } from '../../src/editor/create-editor.js';
import { moduleFile } from '../../src/file/module-file.js';
import { readModule } from '../../src/file/read-module.js';
import { everything } from '../fixtures/everything.js';

const editorOffline = () =>
  createEditor({
    openAudio: () => ({
      context: new OfflineAudioContext(2, 4800, 48_000),
      close: () => undefined,
    }),
  });

test.each([
  ['My Filter', 'my-filter.json'],
  ['VCO #2 (beta)', 'vco-2-beta.json'],
  ['✳︎', 'module.json'],
])('names the file of "%s" %s', (name, file) => {
  expect(moduleFile({ ...everything, name }).name).toBe(file);
});

test('reads back what it writes', () => {
  expect(readModule(moduleFile(everything).text)).toEqual({ spec: everything, issues: [] });
});

test.each([
  ['not JSON', '{ "name": ', 'shape'],
  ['not a module', '[]', 'shape'],
  ['wired wrongly', JSON.stringify({ ...everything, wires: [['nope', 'l']] }), 'unknown-endpoint'],
])('refuses a file that is %s', (_, text, code) => {
  const { spec, issues } = readModule(text);

  expect(spec).toBeUndefined();
  expect(issues[0]?.code).toBe(code);
});

test('exports the module as it is, and imports it again', () => {
  const editor = editorOffline();
  editor.model().name.set('Mine');
  const file = editor.exportModule()!;
  editor.open('output');

  expect(editor.importModule(file.text)).toEqual([]);

  expect(file.name).toBe('mine.json');
  expect(editor.spec().name).toBe('Mine');
});

test('keeps what is open when a file is refused', () => {
  const editor = editorOffline();
  const before = editor.model();
  editor.add('knob');

  expect(editor.importModule('{}').length).toBeGreaterThan(0);

  expect(editor.model()).toBe(before);
  expect(editor.selection()).toBeDefined();
});

test('has nothing to export while the module is invalid', () => {
  const editor = editorOffline();

  editor.model().name.set('');

  expect(editor.exportModule()).toBeUndefined();
});
