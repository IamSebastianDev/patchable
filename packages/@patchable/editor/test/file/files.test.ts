import { oscillator, output } from '@repository/fixtures';
import { expect, test } from 'vitest';
import { createEditor } from '../../src/editor/create-editor.js';
import { moduleFile } from '../../src/file/module-file.js';
import { readModule } from '../../src/file/read-module.js';
import { everything } from '../fixtures/everything.js';

test.each([
  ['My Filter', 'my-filter.json'],
  ['VCO #2 (beta)', 'vco-2-beta.json'],
  ['✳︎', 'module.json'],
])('names the file of "%s" %s', (id, file) => {
  expect(moduleFile({ ...everything, id }).name).toBe(file);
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
  const editor = createEditor(oscillator);
  editor.model().name.set('Mine');
  const file = editor.exportModule()!;
  editor.importModule(JSON.stringify(output));

  expect(editor.importModule(file.text)).toEqual([]);

  expect(file.name).toBe('test-oscillator.json');
  expect(editor.spec().name).toBe('Mine');
});

test('keeps what is open when a file is refused', () => {
  const editor = createEditor(oscillator);
  const before = editor.model();
  editor.add('knob');

  expect(editor.importModule('{}').length).toBeGreaterThan(0);

  expect(editor.model()).toBe(before);
  expect(editor.selection()).toBeDefined();
});

test('has nothing to export while the module is invalid', () => {
  const editor = createEditor(oscillator);

  editor.model().name.set('');

  expect(editor.exportModule()).toBeUndefined();
});
