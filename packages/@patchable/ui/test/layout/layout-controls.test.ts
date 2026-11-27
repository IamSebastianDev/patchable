import { output } from '@patchable/modules';
import { expect, test } from 'vitest';
import { layoutControls } from '../../src/layout/layout-controls.js';

test('places knobs above a row of jacks, inside the panel', () => {
  const positions = layoutControls(output);

  expect(positions.get('volume')).toEqual({ x: 45, y: 96 });
  expect(positions.get('l')).toEqual({ x: 22.5, y: 336 });
  expect(positions.get('r')).toEqual({ x: 67.5, y: 336 });
});

test('keeps a position the spec asks for', () => {
  const placed = layoutControls({
    ...output,
    controls: [{ id: 'l', kind: 'jack', dir: 'in', x: 10, y: 20 }],
  });

  expect(placed.get('l')).toEqual({ x: 10, y: 20 });
});
