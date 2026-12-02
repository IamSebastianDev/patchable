import { grain } from '@grainular/grains';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

const chooser: ModuleSpec = {
  creator: 'Test',
  id: 'Test:Chooser',
  name: 'Chooser',
  controls: [
    { id: 'way', kind: 'switch', options: ['a', 'b'], labels: ['Rand', 'Walk'] },
    { id: 'screen', kind: 'display' },
  ],
  nodes: [],
  wires: [['way', 'screen']],
};

test('shows on a display what the switch wired to it stands on', async () => {
  const { find, modules, cables } = mountRack();
  const way = grain(0);
  cables.set([]);
  modules.set([
    { id: 'one', spec: chooser, at: grain({ row: 0, x: 0 }), values: { way }, levels: {} },
  ]);
  await expect.poll(() => find('[data-part="display"]')).toBeTruthy();
  const reads = () => find('[data-part="display"]').textContent.trim();
  expect(reads()).toBe('Rand');

  way.set(1);

  expect(reads()).toBe('Walk');
});
