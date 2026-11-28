import { expect, test } from 'vitest';
import { grab } from '../fixtures/drag.js';
import { memoryBench } from '../fixtures/memory-bench.js';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const mounted = async () => {
  const { bench, cables, asked } = memoryBench();
  const workshop = mountWorkshop(bench);
  const jack = (module: string, name: string) =>
    workshop.find(`[data-module="${module}"][data-jack="${name}"]`);
  await expect.poll(() => jack('bench', 'sine')).toBeTruthy();

  return { ...workshop, jack, cables, asked };
};

test('runs the module, patched by hand from the rail, and stops it again', async () => {
  const { part, jack, cables, asked, handle } = await mounted();
  expect(part('draw').textContent?.trim()).toBe('42 mA');

  part('run').click();
  await expect.poll(() => handle('tune')).toBeNull();
  grab(jack('bench', 'sine')).dropOn(jack('draft', 'out'));
  // Two outputs: nothing is joined.
  expect(cables()).toEqual([]);
  grab(jack('draft', 'out')).dropOn(jack('bench', 'out'));

  expect(cables()).toEqual([
    { from: { module: 'draft', jack: 'out' }, to: { module: 'bench', jack: 'out' } },
  ]);
  part('run').click();
  await expect.poll(() => handle('tune')).toBeTruthy();
  expect(asked).toEqual(['start', 'stop']);
});

test('stops as soon as the module is changed', async () => {
  const { part, editor, asked } = await mounted();
  part('run').click();

  editor.model().name.set('Renamed');

  await expect.poll(() => asked).toEqual(['start', 'stop']);
});
