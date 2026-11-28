import { expect, test } from 'vitest';
import { screenPath } from '../../src/screen/screen-path.js';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const trace = (channel: string) =>
  document.querySelector(`[data-part="screen"] [data-trace="${channel}"]`)!.getAttribute('d')!;

test('draws a line through the lows and highs of the columns there are', () => {
  const samples = Float32Array.from([0, 0, -1, 1, 0.5, 0.5]);

  expect(screenPath({ samples, points: 3, filled: 2 })).toBe(
    'M42.7 50.0 42.7 50.0 L128.0 98.0 128.0 2.0',
  );
  expect(screenPath({ samples, points: 3, filled: 0 })).toBe('');
});

test('adds a screen, which shows two traces while designed, and resizes', async () => {
  const { editor, part, input, change } = mountWorkshop();
  part('add-screen').click();
  await expect.poll(() => input('height')).toBeTruthy();

  expect([trace('a').startsWith('M'), trace('b').startsWith('M')]).toEqual([true, true]);
  change(input('size'), '120');
  change(input('height'), '70');

  const screen = part('screen');
  expect([screen.offsetWidth, screen.offsetHeight]).toEqual([120, 70]);
  expect(editor.spec().controls.at(-1)).toMatchObject({ kind: 'screen', size: 120, height: 70 });
  expect(editor.issues()).toEqual([]);
});
