import { createRack, openMidi } from '@patchable/rack';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test, vi } from 'vitest';
import { menuFor } from '../../src/rack/menu/menu-for.js';

const spec: ModuleSpec = {
  id: 'Test:Knob',
  name: 'Knob',
  creator: 'Test',
  controls: [{ id: 'level', kind: 'knob', min: 0, max: 1, default: 0 }],
  nodes: [],
  wires: [],
};

const mapping = { device: 'Desk', channel: 1, cc: 7 };

const nothing = () => {};

const setUp = (mappings?: Record<string, typeof mapping>) => {
  const rack = createRack({
    patch: { modules: [{ id: 'one', spec, mappings }], cables: [] },
    openAudio: () => ({ context: new OfflineAudioContext(1, 128, 48_000), close: () => {} }),
    midi: openMidi(),
    settle: 0,
  });
  const openFor = menuFor({
    rack,
    behind: () => false,
    onRowKind: nothing,
    addModule: nothing,
    onEdit: nothing,
    onShow: nothing,
    onReference: nothing,
    turnOver: nothing,
    fitView: nothing,
    resetView: nothing,
  });
  const items = () => openFor({ x: 0, y: 0, module: 'one', knob: 'level' }).groups.flat();
  const labels = () => items().map(({ label }) => label);
  const choose = (wanted: string) =>
    items()
      .find(({ label }) => label === wanted)!
      .run();

  return { rack, labels, choose };
};

const find = (selector: string) => document.querySelector<HTMLElement>(selector);

test('offers to map a knob, and waits for a control until cancelled', async () => {
  const { rack, labels, choose } = setUp();
  expect(labels()).not.toContain('Remove mapping');

  choose('Map to CC…');
  await vi.waitUntil(() => find('[data-part="learn-cc"]'));
  find('[data-answer="cancel"]')!.click();

  await vi.waitUntil(() => !find('[data-part="learn-cc"]'));
  expect(rack.patch().modules[0]!.mappings).toBeUndefined();
});

test('shows what a mapped knob follows, and removes it', () => {
  const { rack, labels, choose } = setUp({ level: mapping });
  expect(labels()).toContain('CC 7 · ch 1 · Desk (not connected)');
  expect(labels()).toContain('Remap…');

  choose('Remove mapping');

  expect(rack.patch().modules[0]!.mappings).toBeUndefined();
  expect(labels()).toContain('Map to CC…');
});
