import { expect, test } from 'vitest';
import * as library from '../src/index.js';

const specs = Object.values(library).flat();

// What is picked on such a module can only be read from its lamps.
test('keeps lit, in performance mode, every lamp that shows what a button picked', () => {
  const dropped = specs.flatMap(({ name, nodes, controls, wires }) => {
    const choosers = new Set(nodes.flatMap(({ id, type }) => (type === 'chooser' ? [id] : [])));

    return wires.flatMap(([from, to]) => {
      const lamp = controls.find((control) => control.id === to && control.kind === 'led');
      const picks = choosers.has(from.split('.')[0]!);

      return picks && lamp?.kind === 'led' && !lamp.essential ? [`${name} ${to}`] : [];
    });
  });

  expect(dropped).toEqual([]);
});
