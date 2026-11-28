import { expect, test } from 'vitest';
import { barPaths } from '../../src/display/views/bar-paths.js';

test('stands a bar for each value, apart, from the foot up', () => {
  expect(barPaths(Float32Array.from([1, 0.5]))).toBe(
    'M12.8 100h102.4v-100.0h-102.4ZM140.8 100h102.4v-50.0h-102.4Z',
  );
});
