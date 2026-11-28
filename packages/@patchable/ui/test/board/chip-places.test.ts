import { createModel } from '@patchable/editor';
import { manifests } from '@patchable/nodes';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { chipPlaces } from '../../src/board/chip-places.js';
import { PANEL_HEIGHT } from '../../src/layout/panel-size.js';

const chip = (type: string) => {
  const spec: ModuleSpec = { name: 'One', controls: [], wires: [], nodes: [{ id: 'one', type }] };

  return chipPlaces(createModel({ spec, manifests }).nodes()[0]!);
};

test('shares a row among a long run of numbered ports, keeping the chip short', () => {
  const { rows, height, ports } = chip('sequencer');

  expect(rows.map(({ name }) => name)).toEqual(['on', 'step', 'lamp']);
  expect(height).toBeLessThan(PANEL_HEIGHT / 2);
  expect(ports.size).toBe(33);
});

test('lists ports one by one where numbers do not count from one', () => {
  expect(chip('clockDivider').rows).toEqual([]);
});
