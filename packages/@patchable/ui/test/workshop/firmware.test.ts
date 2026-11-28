import { expect, test } from 'vitest';
import { memoryBench } from '../fixtures/memory-bench.js';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const mounted = async () => {
  const { bench, asked, faults } = memoryBench();
  const workshop = mountWorkshop(bench);
  workshop.editor.insert('firmware');
  await expect.poll(() => workshop.part('code')).toBeTruthy();
  const field = () => {
    const found = workshop.part('code');
    if (!(found instanceof HTMLTextAreaElement)) throw new Error('expected a text area');

    return found;
  };
  const write = (code: string) => {
    field().value = code;
    field().dispatchEvent(new Event('change', { bubbles: true }));
  };
  const kept = () => workshop.node('firmware1')?.code;

  return { ...workshop, field, write, kept, asked, faults };
};

test('shows the code of a node that runs some, and keeps what is written', async () => {
  const { field, write, kept, editor } = await mounted();
  expect(field().value).toContain('return () =>');
  expect(kept()).toBeUndefined();

  write('return 1;');
  expect(kept()).toBe('return 1;');
  expect(editor.issues()).toEqual([]);

  editor.undo();
  await expect.poll(() => field().value).toContain('return () =>');
});

test('takes the code on Apply, or Cmd with Enter', async () => {
  const { field, part, kept } = await mounted();
  field().value = 'return 2;';
  part('apply').click();
  expect(kept()).toBe('return 2;');

  field().value = 'return 3;';
  field().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', metaKey: true }));
  expect(kept()).toBe('return 3;');
});

test('hands new code to a running module without stopping it, and says what is wrong', async () => {
  const { part, write, asked, faults } = await mounted();
  part('run').click();

  write('return 4;');
  await expect.poll(() => asked).toEqual(['start', 'rewrite']);
  faults.set({ firmware1: { message: 'ReferenceError: x is not defined', line: 2 } });

  await expect
    .poll(() => part('fault').textContent?.trim())
    .toBe('Line 2 · ReferenceError: x is not defined');
});

test('is not there for a module that runs no code', () => {
  const { part } = mountWorkshop();

  expect(part('firmware').hidden).toBe(true);
});

test('draws the code behind the field, and marks the line that is wrong', async () => {
  const { part, field, faults } = await mounted();
  field().value = 'const a = 1;\nreturn b;';
  field().dispatchEvent(new Event('input', { bubbles: true }));
  const lines = () => [...part('lines').children];

  expect(part('paint').textContent).toContain('return b;');
  expect(lines().map((line) => line.textContent)).toEqual(['1', '2']);

  part('run').click();
  faults.set({ firmware1: { message: 'ReferenceError: b is not defined', line: 2 } });

  await expect.poll(() => lines()[1]?.hasAttribute('data-wrong')).toBe(true);
});

test('calls the ports on the board what the code calls them', async () => {
  const { chip, write } = await mounted();
  const port = (name: string) =>
    chip('firmware1').querySelector(`[data-port="${name}"]`)?.textContent?.trim();
  expect(port('in1')).toBe('in1');

  write('// @in1 Strike\n//@p1  Pitch of it  \nreturn 0;');

  await expect
    .poll(() => [port('in1'), port('p1'), port('in2')])
    .toEqual(['Strike', 'Pitch of it', 'in2']);
});

test('lets the wheel over the code through to what scrolls it', async () => {
  const { field } = await mounted();

  expect(getComputedStyle(field()).overscrollBehaviorY).toBe('auto');
});
