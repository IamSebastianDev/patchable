import { grain } from '@grainular/grains';
import { mount } from '@grainular/nord';
import type { TextView } from '@patchable/spec';
import { SegmentDrawing } from '../../src/display/views/segment-view.component.js';
import { expect, test } from 'vitest';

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
