import { grain } from '@grainular/grains';
import { mount } from '@grainular/nord';
import type { TextView } from '@patchable/spec';
import { SegmentDrawing } from '../../src/display/views/segment-view.component.js';
import { isWired } from '@patchable/editor';
import { expect, test } from 'vitest';
import { traceLines } from '../../src/display/views/trace-lines.js';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

test('draws a line through the lows and highs of the columns there are', () => {
  const samples = Float32Array.from([0, 0, -1, 1, 0.5, 0.5]);

  expect(traceLines({ samples, points: 3, filled: 2 })).toBe(
    'M42.7 50.0 42.7 50.0 L128.0 98.0 128.0 2.0',
  );
  expect(traceLines({ samples, points: 3, filled: 0 })).toBe('');
});

test('adds a display, empty until wired, which shows what is wired to it', async () => {
  const { editor, part, input, change } = mountWorkshop();
  part('add-display').click();
  await expect.poll(() => input('height')).toBeTruthy();
  const shows = () => part('display').firstElementChild;
  expect([part('display').offsetWidth, part('display').offsetHeight]).toEqual([56, 20]);
  expect(shows()).toBeNull();

  editor.insert('scope');
  const { controls, nodes, wires } = editor.model();
  const watcher = nodes().at(-1)!;
  const screen = controls().at(-1)!;
  if (!isWired(screen)) throw new Error('A display is wired to.');
  wires.update((all) => [...all, { from: watcher.ports['trace']!, to: screen }]);
  await expect.poll(() => part('traces')).toBeTruthy();
  editor.select(controls().at(-1));
  await expect.poll(() => input('size')).toBeTruthy();
  change(input('size'), '120');
  change(input('height'), '70');

  expect([part('display').offsetWidth, part('display').offsetHeight]).toEqual([120, 70]);
  expect(editor.issues()).toEqual([]);
});

test('can be a liquid crystal panel or segment letters, picked in its properties', async () => {
  const { editor, part, find, change } = mountWorkshop();
  editor.add('display');
  await expect.poll(() => find('[data-field="style"]')).toBeTruthy();
  const pick = find('[data-field="style"]');
  if (!(pick instanceof HTMLSelectElement)) throw new Error('expected a select');
  const style = () => part('display').dataset['style'];

  change(pick, 'lcd');
  expect([style(), getComputedStyle(part('display')).backgroundColor]).toEqual([
    'lcd',
    'rgb(169, 184, 155)',
  ]);
  change(pick, 'segment');

  await expect.poll(style).toBe('segment');
  expect(editor.spec().controls.at(-1)).toMatchObject({ style: 'segment' });
});

test('lights the segments of the letters it is given', async () => {
  const host = document.createElement('div');
  document.body.replaceChildren(host);
  const view = grain<TextView>({ kind: 'text', text: 'a1' });
  mount(() => SegmentDrawing(view), { to: host });
  const cells = () =>
    [...host.querySelectorAll<SVGElement>('svg')].slice(0, 3).map((cell) => cell.dataset['cell']);
  await expect.poll(cells).toEqual(['abcefgG', 'bc', '']);
  // Drawn, which only what is parsed as SVG is.
  expect(host.querySelector('path')).toBeInstanceOf(SVGPathElement);

  view.set({ kind: 'text', text: '·' });

  await expect.poll(cells).toEqual(['.', '', '']);
});
